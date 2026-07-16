/**
 * Analytics Module
 * Handles data aggregation and Chart.js visualization for 10 interactive charts
 */

class AnalyticsManager {
  constructor() {
    this.analyticsData = null;
    this.charts = {};
  }

  /**
   * Load analytics data from API
   */
  async loadAnalytics() {
    try {
      const response = await auth.fetch('/api/analytics');
      if (!response.ok) throw new Error('Failed to fetch analytics');
      
      this.analyticsData = await response.json();
      return this.analyticsData;
    } catch (error) {
      console.error('Error loading analytics:', error);
      return null;
    }
  }

  /**
   * Destroy all existing charts
   */
  destroyAllCharts() {
    Object.values(this.charts).forEach(chart => {
      if (chart) chart.destroy();
    });
    this.charts = {};
  }

  /**
   * Chart 1: Overall Summary Stats
   */
  renderSummaryStats(containerId) {
    const container = document.getElementById(containerId);
    if (!this.analyticsData) return;

    const stats = this.analyticsData.summary;
    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 1.5rem; border-radius: 8px;">
          <div style="font-size: 0.875rem; opacity: 0.9;">Total Students</div>
          <div style="font-size: 2rem; font-weight: bold;">${stats.totalStudents}</div>
        </div>
        <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 1.5rem; border-radius: 8px;">
          <div style="font-size: 0.875rem; opacity: 0.9;">Average CGPA</div>
          <div style="font-size: 2rem; font-weight: bold;">${stats.averageCGPA.toFixed(2)}</div>
        </div>
        <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 1.5rem; border-radius: 8px;">
          <div style="font-size: 0.875rem; opacity: 0.9;">Avg Attendance</div>
          <div style="font-size: 2rem; font-weight: bold;">${stats.averageAttendance.toFixed(1)}%</div>
        </div>
        <div style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); color: white; padding: 1.5rem; border-radius: 8px;">
          <div style="font-size: 0.875rem; opacity: 0.9;">Placed Students</div>
          <div style="font-size: 2rem; font-weight: bold;">${stats.placedStudents}</div>
        </div>
      </div>
    `;
  }

  /**
   * Chart 2: CGPA Distribution
   */
  renderCGPADistribution(containerId) {
    if (this.charts[containerId]) this.charts[containerId].destroy();
    
    const ctx = document.getElementById(containerId).getContext('2d');
    const data = this.analyticsData.cgpaDistribution;

    this.charts[containerId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(d => `${d.range}`),
        datasets: [{
          label: 'Students',
          data: data.map(d => d.count),
          backgroundColor: 'rgba(102, 126, 234, 0.7)',
          borderColor: 'rgba(102, 126, 234, 1)',
          borderWidth: 1,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: 'CGPA Distribution' },
        },
      },
    });
  }

  /**
   * Chart 3: Attendance Distribution
   */
  renderAttendanceDistribution(containerId) {
    if (this.charts[containerId]) this.charts[containerId].destroy();
    
    const ctx = document.getElementById(containerId).getContext('2d');
    const data = this.analyticsData.attendanceDistribution;

    this.charts[containerId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(d => `${d.range}%`),
        datasets: [{
          label: 'Students',
          data: data.map(d => d.count),
          backgroundColor: 'rgba(74, 144, 226, 0.7)',
          borderColor: 'rgba(74, 144, 226, 1)',
          borderWidth: 1,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: 'Attendance Distribution' },
        },
      },
    });
  }

  /**
   * Chart 4: Students by College
   */
  renderStudentsByCollege(containerId) {
    if (this.charts[containerId]) this.charts[containerId].destroy();
    
    const ctx = document.getElementById(containerId).getContext('2d');
    const data = this.analyticsData.studentsByCollege;

    this.charts[containerId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: data.map(d => d.college),
        datasets: [{
          data: data.map(d => d.count),
          backgroundColor: [
            '#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe',
            '#00f2fe', '#43e97b', '#38f9d7', '#fa709a', '#fee140',
          ],
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: 'Students by College' },
          legend: { position: 'right' },
        },
      },
    });
  }

  /**
   * Chart 5: Students by State
   */
  renderStudentsByState(containerId) {
    if (this.charts[containerId]) this.charts[containerId].destroy();
    
    const ctx = document.getElementById(containerId).getContext('2d');
    const data = this.analyticsData.studentsByState;

    this.charts[containerId] = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: data.map(d => d.state),
        datasets: [{
          data: data.map(d => d.count),
          backgroundColor: ['#667eea', '#764ba2', '#f5576c'],
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: 'Students by State' },
        },
      },
    });
  }

  /**
   * Chart 6: Students by Branch
   */
  renderStudentsByBranch(containerId) {
    if (this.charts[containerId]) this.charts[containerId].destroy();
    
    const ctx = document.getElementById(containerId).getContext('2d');
    const data = this.analyticsData.studentsByBranch;

    this.charts[containerId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(d => d.branch),
        datasets: [{
          label: 'Students',
          data: data.map(d => d.count),
          backgroundColor: 'rgba(245, 87, 108, 0.7)',
          borderColor: 'rgba(245, 87, 108, 1)',
          borderWidth: 1,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: {
          title: { display: true, text: 'Students by Branch' },
        },
      },
    });
  }

  /**
   * Chart 7: Placement Status
   */
  renderPlacementStatus(containerId) {
    if (this.charts[containerId]) this.charts[containerId].destroy();
    
    const ctx = document.getElementById(containerId).getContext('2d');
    const data = this.analyticsData.placementStatus;

    this.charts[containerId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: data.map(d => d.status),
        datasets: [{
          data: data.map(d => d.count),
          backgroundColor: ['#43e97b', '#f5576c', '#ffd89b'],
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: 'Placement Status' },
        },
      },
    });
  }

  /**
   * Chart 8: Internship Status
   */
  renderInternshipStatus(containerId) {
    if (this.charts[containerId]) this.charts[containerId].destroy();
    
    const ctx = document.getElementById(containerId).getContext('2d');
    const data = this.analyticsData.internshipStatus;

    this.charts[containerId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(d => d.status),
        datasets: [{
          label: 'Students',
          data: data.map(d => d.count),
          backgroundColor: ['#667eea', '#764ba2', '#f5576c'],
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: 'Internship Status' },
        },
      },
    });
  }

  /**
   * Chart 9: Projects vs Assignments Completion
   */
  renderProjectsAssignments(containerId) {
    if (this.charts[containerId]) this.charts[containerId].destroy();
    
    const ctx = document.getElementById(containerId).getContext('2d');
    const data = this.analyticsData.projectsAssignments;

    this.charts[containerId] = new Chart(ctx, {
      type: 'scatter',
      data: {
        datasets: [{
          label: 'Students',
          data: data.map(d => ({ x: d.assignments, y: d.projects })),
          backgroundColor: 'rgba(102, 126, 234, 0.6)',
          borderColor: 'rgba(102, 126, 234, 1)',
          borderWidth: 1,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: 'Projects vs Assignments' },
        },
        scales: {
          x: { title: { display: true, text: 'Assignments Completed' } },
          y: { title: { display: true, text: 'Projects Completed' } },
        },
      },
    });
  }

  /**
   * Chart 10: Semester-wise CGPA Trend
   */
  renderSemesterTrend(containerId) {
    if (this.charts[containerId]) this.charts[containerId].destroy();
    
    const ctx = document.getElementById(containerId).getContext('2d');
    const data = this.analyticsData.semesterTrend;

    this.charts[containerId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.map(d => `Sem ${d.semester}`),
        datasets: [{
          label: 'Average CGPA',
          data: data.map(d => d.avgCGPA),
          borderColor: 'rgba(102, 126, 234, 1)',
          backgroundColor: 'rgba(102, 126, 234, 0.1)',
          borderWidth: 2,
          tension: 0.3,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: 'Semester-wise CGPA Trend' },
        },
      },
    });
  }

  /**
   * Render all charts
   */
  async renderAllCharts() {
    await this.loadAnalytics();
    if (!this.analyticsData) return;

    this.renderSummaryStats('summaryStats');
    this.renderCGPADistribution('cgpaChart');
    this.renderAttendanceDistribution('attendanceChart');
    this.renderStudentsByCollege('collegeChart');
    this.renderStudentsByState('stateChart');
    this.renderStudentsByBranch('branchChart');
    this.renderPlacementStatus('placementChart');
    this.renderInternshipStatus('internshipChart');
    this.renderProjectsAssignments('projectsChart');
    this.renderSemesterTrend('semesterChart');
  }
}

// Create global analytics manager instance
const analyticsManager = new AnalyticsManager();
