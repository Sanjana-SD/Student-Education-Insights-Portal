const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');
const db = require('./db');

/**
 * Import script for syncing student data from CSV or Google Sheets
 * Run: node import.js <csv_file_path>
 * 
 * Expected CSV format:
 * Name, Email, Phone, College, State, Branch, Semester, CGPA, Attendance, Placement Status, Internship Status
 */

async function importStudentsFromCSV(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      console.error(`❌ File not found: ${filePath}`);
      process.exit(1);
    }

    console.log(`📂 Reading file: ${filePath}\n`);

    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        await processAndInsertStudents(results.data, filePath);
      },
      error: (error) => {
        console.error('❌ CSV parsing error:', error.message);
        process.exit(1);
      },
    });
  } catch (error) {
    console.error('❌ Import error:', error.message);
    process.exit(1);
  }
}

/**
 * Process and insert students into database
 */
async function processAndInsertStudents(students, filePath) {
  try {
    await db.init();

    let inserted = 0;
    let updated = 0;
    let errors = 0;

    console.log(`📊 Processing ${students.length} records...\n`);

    for (const student of students) {
      try {
        // Normalize field names (handle different casing/spacing)
        const normalized = normalizeStudentData(student);

        if (!normalized.name || !normalized.email || !normalized.college) {
          console.log(`⚠️  Skipping record with missing required fields: ${JSON.stringify(student)}`);
          errors++;
          continue;
        }

        // Check if student exists
        const existing = await db.get(
          'SELECT id FROM students WHERE email = ?',
          [normalized.email]
        );

        if (existing) {
          // Update existing student
          await db.run(`
            UPDATE students
            SET name = ?, phone = ?, college = ?, state = ?, branch = ?, semester = ?, cgpa = ?, 
                attendance_percentage = ?, internship_status = ?, placement_status = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `, [
            normalized.name,
            normalized.phone,
            normalized.college,
            normalized.state,
            normalized.branch,
            normalized.semester,
            normalized.cgpa,
            normalized.attendance,
            normalized.internship_status,
            normalized.placement_status,
            existing.id,
          ]);
          updated++;
        } else {
          // Insert new student
          await db.run(`
            INSERT INTO students
            (name, email, phone, college, state, branch, semester, cgpa, attendance_percentage, internship_status, placement_status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            normalized.name,
            normalized.email,
            normalized.phone,
            normalized.college,
            normalized.state,
            normalized.branch,
            normalized.semester,
            normalized.cgpa,
            normalized.attendance,
            normalized.internship_status,
            normalized.placement_status,
          ]);
          inserted++;
        }
      } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) {
          console.log(`⚠️  Duplicate email encountered, updating instead: ${student.Email || 'N/A'}`);
          updated++;
        } else {
          console.error(`❌ Error processing record: ${error.message}`);
          errors++;
        }
      }
    }

    // Print summary
    console.log('\n📋 Import Summary:');
    console.log(`   ✅ New Students: ${inserted}`);
    console.log(`   🔄 Updated: ${updated}`);
    console.log(`   ❌ Errors: ${errors}`);
    console.log(`   📊 Total: ${inserted + updated + errors}\n`);

    // Print database summary
    const summary = await db.get(`
      SELECT
        COUNT(*) as totalStudents,
        AVG(cgpa) as avgCGPA,
        AVG(attendance_percentage) as avgAttendance
      FROM students
    `);

    console.log('💾 Database Summary:');
    console.log(`   Total Students: ${summary.totalStudents}`);
    console.log(`   Average CGPA: ${(summary.avgCGPA || 0).toFixed(2)}`);
    console.log(`   Average Attendance: ${(summary.avgAttendance || 0).toFixed(1)}%\n`);

    await db.close();
  } catch (error) {
    console.error('❌ Processing error:', error.message);
    await db.close();
    process.exit(1);
  }
}

/**
 * Normalize student data from various CSV formats
 */
function normalizeStudentData(student) {
  // Map common field name variations
  const fieldMap = {
    'name': ['name', 'student_name', 'full_name', 'Name', 'Student Name', 'Full Name'],
    'email': ['email', 'student_email', 'Email', 'Student Email'],
    'phone': ['phone', 'phone_number', 'mobile', 'contact', 'Phone', 'Phone Number', 'Mobile', 'Contact'],
    'college': ['college', 'college_name', 'university', 'institution', 'College', 'College Name', 'University', 'Institution'],
    'state': ['state', 'state_name', 'region', 'State', 'State Name', 'Region'],
    'branch': ['branch', 'department', 'major', 'specialization', 'Branch', 'Department', 'Major', 'Specialization'],
    'semester': ['semester', 'year', 'current_semester', 'Semester', 'Year', 'Current Semester'],
    'cgpa': ['cgpa', 'gpa', 'grade_point', 'CGPA', 'GPA', 'Grade Point'],
    'attendance': ['attendance', 'attendance_percentage', 'attendance_percent', 'Attendance', 'Attendance %'],
    'internship_status': ['internship_status', 'internship', 'Internship Status', 'Internship'],
    'placement_status': ['placement_status', 'placement', 'job_status', 'Placement Status', 'Placement', 'Job Status'],
  };

  const normalized = {};

  // Normalize each field
  for (const [key, aliases] of Object.entries(fieldMap)) {
    for (const alias of aliases) {
      if (student[alias] !== undefined && student[alias] !== null && student[alias].toString().trim() !== '') {
        const value = student[alias].toString().trim();
        
        if (key === 'cgpa' || key === 'semester' || key === 'attendance') {
          normalized[key] = parseFloat(value) || null;
        } else {
          normalized[key] = value;
        }
        break;
      }
    }

    if (!normalized[key]) {
      normalized[key] = null;
    }
  }

  return normalized;
}

/**
 * Sample CSV format for import
 */
function printSampleCSV() {
  const sample = `Name,Email,Phone,College,State,Branch,Semester,CGPA,Attendance,Placement Status,Internship Status
Rahul Kumar,rahul@example.com,9876543210,NIT Warangal,Andhra Pradesh,CSE,4,3.8,95,Placed,Completed
Priya Singh,priya@example.com,9876543211,IIIT Hyderabad,Andhra Pradesh,ECE,3,3.9,98,Pending,In Progress
Amit Patel,amit@example.com,9876543212,IIT Bombay,Maharashtra,Mechanical,5,3.5,87,Placed,Completed`;

  console.log('📝 Sample CSV Format:');
  console.log(sample);
  console.log('\n💡 Required fields: Name, Email, College');
  console.log('💡 Optional fields: Phone, State, Branch, Semester, CGPA, Attendance, Placement Status, Internship Status\n');
}

// Main execution
const csvFile = process.argv[2];

if (!csvFile) {
  console.log('🚀 Student Import Script\n');
  console.log('Usage: node import.js <path_to_csv_file>\n');
  printSampleCSV();
  process.exit(0);
}

console.log('🚀 Starting import...\n');
importStudentsFromCSV(csvFile);
