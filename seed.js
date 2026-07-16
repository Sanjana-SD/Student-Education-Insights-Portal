const db = require('./db');
const bcryptjs = require('bcryptjs');

/**
 * Seed script to populate demo data
 * Run: node seed.js
 */

async function seedDatabase() {
  try {
    await db.init();
    console.log('🌱 Seeding database...\n');

    // Create admin user
    const adminPassword = await bcryptjs.hash('admin123', 10);
    await db.run(
      'INSERT OR IGNORE INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      ['admin', 'admin@portal.com', adminPassword]
    );
    console.log('✅ Admin user created (username: admin, password: admin123)');

    // Sample students data
    const students = [
      {
        name: 'Rahul Kumar',
        email: 'rahul.kumar@example.com',
        phone: '9876543210',
        college: 'NIT Warangal',
        state: 'Andhra Pradesh',
        branch: 'CSE',
        semester: 4,
        cgpa: 3.8,
        attendance_percentage: 95,
        assignments_completed: 45,
        projects_completed: 8,
        internship_status: 'Completed',
        placement_status: 'Placed',
      },
      {
        name: 'Priya Singh',
        email: 'priya.singh@example.com',
        phone: '9876543211',
        college: 'IIIT Hyderabad',
        state: 'Andhra Pradesh',
        branch: 'ECE',
        semester: 3,
        cgpa: 3.9,
        attendance_percentage: 98,
        assignments_completed: 48,
        projects_completed: 9,
        internship_status: 'In Progress',
        placement_status: 'Pending',
      },
      {
        name: 'Amit Patel',
        email: 'amit.patel@example.com',
        phone: '9876543212',
        college: 'IIT Bombay',
        state: 'Maharashtra',
        branch: 'Mechanical',
        semester: 5,
        cgpa: 3.5,
        attendance_percentage: 87,
        assignments_completed: 42,
        projects_completed: 7,
        internship_status: 'Completed',
        placement_status: 'Placed',
      },
      {
        name: 'Anjali Verma',
        email: 'anjali.verma@example.com',
        phone: '9876543213',
        college: 'Anna University',
        state: 'Tamil Nadu',
        branch: 'Civil',
        semester: 4,
        cgpa: 3.2,
        attendance_percentage: 92,
        assignments_completed: 38,
        projects_completed: 6,
        internship_status: 'Not Started',
        placement_status: 'Pending',
      },
      {
        name: 'Arjun Desai',
        email: 'arjun.desai@example.com',
        phone: '9876543214',
        college: 'NIT Rourkee',
        state: 'Uttarakhand',
        branch: 'CSE',
        semester: 6,
        cgpa: 3.7,
        attendance_percentage: 94,
        assignments_completed: 50,
        projects_completed: 9,
        internship_status: 'Completed',
        placement_status: 'Placed',
      },
      {
        name: 'Neha Sharma',
        email: 'neha.sharma@example.com',
        phone: '9876543215',
        college: 'BITS Pilani',
        state: 'Rajasthan',
        branch: 'EEE',
        semester: 4,
        cgpa: 3.6,
        attendance_percentage: 89,
        assignments_completed: 43,
        projects_completed: 8,
        internship_status: 'In Progress',
        placement_status: 'Pending',
      },
      {
        name: 'Sanjana Reddy',
        email: 'sanjana.reddy@example.com',
        phone: '9876543216',
        college: 'IIIT Hyderabad',
        state: 'Andhra Pradesh',
        branch: 'CSE',
        semester: 5,
        cgpa: 3.9,
        attendance_percentage: 96,
        assignments_completed: 49,
        projects_completed: 10,
        internship_status: 'Completed',
        placement_status: 'Placed',
      },
      {
        name: 'Vikram Menon',
        email: 'vikram.menon@example.com',
        phone: '9876543217',
        college: 'VIT Vellore',
        state: 'Tamil Nadu',
        branch: 'CSE',
        semester: 3,
        cgpa: 3.4,
        attendance_percentage: 88,
        assignments_completed: 40,
        projects_completed: 7,
        internship_status: 'Not Started',
        placement_status: 'Pending',
      },
      {
        name: 'Divya Krishnan',
        email: 'divya.krishnan@example.com',
        phone: '9876543218',
        college: 'NIT Trichy',
        state: 'Tamil Nadu',
        branch: 'ECE',
        semester: 4,
        cgpa: 3.5,
        attendance_percentage: 91,
        assignments_completed: 44,
        projects_completed: 8,
        internship_status: 'Completed',
        placement_status: 'Placed',
      },
      {
        name: 'Karan Chopra',
        email: 'karan.chopra@example.com',
        phone: '9876543219',
        college: 'Delhi University',
        state: 'Delhi',
        branch: 'Computer Science',
        semester: 5,
        cgpa: 3.3,
        attendance_percentage: 85,
        assignments_completed: 39,
        projects_completed: 6,
        internship_status: 'In Progress',
        placement_status: 'Not Placed',
      },
      {
        name: 'Shreya Nair',
        email: 'shreya.nair@example.com',
        phone: '9876543220',
        college: 'IIIT Delhi',
        state: 'Delhi',
        branch: 'CSE',
        semester: 4,
        cgpa: 3.7,
        attendance_percentage: 93,
        assignments_completed: 46,
        projects_completed: 9,
        internship_status: 'Not Started',
        placement_status: 'Pending',
      },
      {
        name: 'Abhishek Singh',
        email: 'abhishek.singh@example.com',
        phone: '9876543221',
        college: 'BIT Mesra',
        state: 'Jharkhand',
        branch: 'IT',
        semester: 6,
        cgpa: 3.8,
        attendance_percentage: 94,
        assignments_completed: 47,
        projects_completed: 9,
        internship_status: 'Completed',
        placement_status: 'Placed',
      },
      {
        name: 'Pooja Kapoor',
        email: 'pooja.kapoor@example.com',
        phone: '9876543222',
        college: 'Symbiosis Pune',
        state: 'Maharashtra',
        branch: 'IT',
        semester: 3,
        cgpa: 3.6,
        attendance_percentage: 90,
        assignments_completed: 42,
        projects_completed: 8,
        internship_status: 'Not Started',
        placement_status: 'Pending',
      },
      {
        name: 'Rohan Gupta',
        email: 'rohan.gupta@example.com',
        phone: '9876543223',
        college: 'LPU Punjab',
        state: 'Punjab',
        branch: 'CSE',
        semester: 4,
        cgpa: 3.2,
        attendance_percentage: 86,
        assignments_completed: 38,
        projects_completed: 6,
        internship_status: 'In Progress',
        placement_status: 'Pending',
      },
      {
        name: 'Zainab Khan',
        email: 'zainab.khan@example.com',
        phone: '9876543224',
        college: 'Jamia Millia Islamia',
        state: 'Delhi',
        branch: 'Computer Science',
        semester: 5,
        cgpa: 3.5,
        attendance_percentage: 89,
        assignments_completed: 41,
        projects_completed: 7,
        internship_status: 'Completed',
        placement_status: 'Placed',
      },
      {
        name: 'Chirag Malhotra',
        email: 'chirag.malhotra@example.com',
        phone: '9876543225',
        college: 'Chandigarh University',
        state: 'Punjab',
        branch: 'IT',
        semester: 3,
        cgpa: 3.4,
        attendance_percentage: 88,
        assignments_completed: 40,
        projects_completed: 7,
        internship_status: 'Not Started',
        placement_status: 'Pending',
      },
      {
        name: 'Aditi Rao',
        email: 'aditi.rao@example.com',
        phone: '9876543226',
        college: 'Sri Venkateswara University',
        state: 'Andhra Pradesh',
        branch: 'ECE',
        semester: 4,
        cgpa: 3.3,
        attendance_percentage: 87,
        assignments_completed: 39,
        projects_completed: 6,
        internship_status: 'In Progress',
        placement_status: 'Pending',
      },
      {
        name: 'Harsh Agarwal',
        email: 'harsh.agarwal@example.com',
        phone: '9876543227',
        college: 'IIT Kanpur',
        state: 'Uttar Pradesh',
        branch: 'Electrical',
        semester: 6,
        cgpa: 3.9,
        attendance_percentage: 97,
        assignments_completed: 50,
        projects_completed: 10,
        internship_status: 'Completed',
        placement_status: 'Placed',
      },
      {
        name: 'Riya Bhat',
        email: 'riya.bhat@example.com',
        phone: '9876543228',
        college: 'Manipal University',
        state: 'Karnataka',
        branch: 'CSE',
        semester: 5,
        cgpa: 3.6,
        attendance_percentage: 91,
        assignments_completed: 44,
        projects_completed: 8,
        internship_status: 'Completed',
        placement_status: 'Placed',
      },
      {
        name: 'Nikhil Joshi',
        email: 'nikhil.joshi@example.com',
        phone: '9876543229',
        college: 'Shobhit University',
        state: 'Uttar Pradesh',
        branch: 'IT',
        semester: 4,
        cgpa: 3.1,
        attendance_percentage: 82,
        assignments_completed: 35,
        projects_completed: 5,
        internship_status: 'Not Started',
        placement_status: 'Not Placed',
      },
    ];

    // Insert students
    for (const student of students) {
      try {
        await db.run(`
          INSERT OR IGNORE INTO students 
          (name, email, phone, college, state, branch, semester, cgpa, attendance_percentage, assignments_completed, projects_completed, internship_status, placement_status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          student.name,
          student.email,
          student.phone,
          student.college,
          student.state,
          student.branch,
          student.semester,
          student.cgpa,
          student.attendance_percentage,
          student.assignments_completed,
          student.projects_completed,
          student.internship_status,
          student.placement_status,
        ]);
      } catch (error) {
        console.log(`⚠️  Student ${student.name} already exists`);
      }
    }

    console.log(`✅ ${students.length} demo students added successfully\n`);

    // Print summary
    const summary = await db.get(`
      SELECT
        COUNT(*) as totalStudents,
        AVG(cgpa) as avgCGPA,
        AVG(attendance_percentage) as avgAttendance,
        SUM(CASE WHEN placement_status = 'Placed' THEN 1 ELSE 0 END) as placedCount
      FROM students
    `);

    console.log('📊 Database Summary:');
    console.log(`   Total Students: ${summary.totalStudents}`);
    console.log(`   Average CGPA: ${summary.avgCGPA.toFixed(2)}`);
    console.log(`   Average Attendance: ${summary.avgAttendance.toFixed(1)}%`);
    console.log(`   Placed Students: ${summary.placedCount}\n`);

    console.log('✨ Seeding complete! You can now run: npm start\n');

    await db.close();
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();
