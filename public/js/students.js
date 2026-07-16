/**
 * Students Directory Module
 * Handles student list display, filtering, searching, and CRUD operations
 */

class StudentManager {
  constructor() {
    this.students = [];
    this.filteredStudents = [];
    this.currentPage = 1;
    this.pageSize = 10;
    this.sortBy = 'name';
    this.sortOrder = 'asc';
    
    this.filters = {
      search: '',
      college: '',
      state: '',
      branch: '',
      minCGPA: 0,
      maxCGPA: 4.0,
      minAttendance: 0,
      maxAttendance: 100,
    };
  }

  /**
   * Load students from API
   */
  async loadStudents() {
    try {
      const response = await auth.fetch('/api/students');
      if (!response.ok) throw new Error('Failed to fetch students');
      
      this.students = await response.json();
      this.applyFilters();
      return this.students;
    } catch (error) {
      console.error('Error loading students:', error);
      return [];
    }
  }

  /**
   * Get unique values for filter dropdowns
   */
  getFilterOptions() {
    return {
      colleges: [...new Set(this.students.map(s => s.college).filter(Boolean))].sort(),
      states: [...new Set(this.students.map(s => s.state).filter(Boolean))].sort(),
      branches: [...new Set(this.students.map(s => s.branch).filter(Boolean))].sort(),
    };
  }

  /**
   * Apply all active filters
   */
  applyFilters() {
    this.filteredStudents = this.students.filter(student => {
      // Search filter
      if (this.filters.search) {
        const searchLower = this.filters.search.toLowerCase();
        const matches = 
          student.name.toLowerCase().includes(searchLower) ||
          student.email.toLowerCase().includes(searchLower) ||
          (student.phone && student.phone.includes(this.filters.search));
        if (!matches) return false;
      }

      // College filter
      if (this.filters.college && student.college !== this.filters.college) {
        return false;
      }

      // State filter
      if (this.filters.state && student.state !== this.filters.state) {
        return false;
      }

      // Branch filter
      if (this.filters.branch && student.branch !== this.filters.branch) {
        return false;
      }

      // CGPA range filter
      if (student.cgpa !== null) {
        if (student.cgpa < this.filters.minCGPA || student.cgpa > this.filters.maxCGPA) {
          return false;
        }
      }

      // Attendance range filter
      if (student.attendance_percentage !== null) {
        if (student.attendance_percentage < this.filters.minAttendance || 
            student.attendance_percentage > this.filters.maxAttendance) {
          return false;
        }
      }

      return true;
    });

    // Apply sorting
    this.applySort();
    this.currentPage = 1; // Reset to first page after filter
  }

  /**
   * Apply sorting
   */
  applySort() {
    this.filteredStudents.sort((a, b) => {
      let aVal = a[this.sortBy];
      let bVal = b[this.sortBy];

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return this.sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return this.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }

  /**
   * Get paginated results
   */
  getPaginatedStudents() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredStudents.slice(start, end);
  }

  /**
   * Get pagination info
   */
  getPaginationInfo() {
    const total = this.filteredStudents.length;
    const totalPages = Math.ceil(total / this.pageSize);
    return {
      currentPage: this.currentPage,
      totalPages,
      total,
      pageSize: this.pageSize,
    };
  }

  /**
   * Create new student
   */
  async createStudent(studentData) {
    try {
      const response = await auth.fetch('/api/students', {
        method: 'POST',
        body: JSON.stringify(studentData),
      });
      
      if (!response.ok) throw new Error('Failed to create student');
      const newStudent = await response.json();
      this.students.push(newStudent);
      this.applyFilters();
      return newStudent;
    } catch (error) {
      console.error('Error creating student:', error);
      throw error;
    }
  }

  /**
   * Update student
   */
  async updateStudent(id, studentData) {
    try {
      const response = await auth.fetch(`/api/students/${id}`, {
        method: 'PUT',
        body: JSON.stringify(studentData),
      });
      
      if (!response.ok) throw new Error('Failed to update student');
      const updated = await response.json();
      
      const index = this.students.findIndex(s => s.id === id);
      if (index !== -1) {
        this.students[index] = updated;
        this.applyFilters();
      }
      return updated;
    } catch (error) {
      console.error('Error updating student:', error);
      throw error;
    }
  }

  /**
   * Delete student
   */
  async deleteStudent(id) {
    try {
      const response = await auth.fetch(`/api/students/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) throw new Error('Failed to delete student');
      
      this.students = this.students.filter(s => s.id !== id);
      this.applyFilters();
    } catch (error) {
      console.error('Error deleting student:', error);
      throw error;
    }
  }

  /**
   * Get single student details
   */
  async getStudent(id) {
    try {
      const response = await auth.fetch(`/api/students/${id}`);
      if (!response.ok) throw new Error('Failed to fetch student');
      return await response.json();
    } catch (error) {
      console.error('Error fetching student:', error);
      throw error;
    }
  }

  /**
   * Update filters and re-apply
   */
  setFilter(filterName, value) {
    this.filters[filterName] = value;
    this.applyFilters();
  }

  /**
   * Set sort column and order
   */
  setSort(column, order) {
    this.sortBy = column;
    this.sortOrder = order;
    this.applySort();
  }

  /**
   * Go to page
   */
  goToPage(pageNum) {
    const maxPage = this.getPaginationInfo().totalPages;
    if (pageNum >= 1 && pageNum <= maxPage) {
      this.currentPage = pageNum;
    }
  }
}

// Create global student manager instance
const studentManager = new StudentManager();
