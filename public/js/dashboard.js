/**
 * Dashboard Module
 * Handles dashboard initialization and quick statistics display
 */

class DashboardManager {
  constructor() {
    this.dashboardData = null;
  }

  /**
   * Load dashboard summary data
   */
  async loadDashboardData() {
    try {
      const response = await auth.fetch('/api/dashboard');
      if (!response.ok) throw new Error('Failed to fetch dashboard data');
      
      this.dashboardData = await response.json();
      return this.dashboardData;
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      return null;
    }
  }

  /**
   * Render quick stats cards
   */
  renderQuickStats(containerId) {
    const container = document.getElementById(containerId);
    if (!this.dashboardData) return;

    const data = this.dashboardData;
    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
          <div style="font-size: 0.875rem; opacity: 0.9; margin-bottom: 0.5rem;">Total Students</div>
          <div style="font-size: 2.5rem; font-weight: bold;">${data.totalStudents}</div>
        </div>
        <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
          <div style="font-size: 0.875rem; opacity: 0.9; margin-bottom: 0.5rem;">Avg CGPA</div>
          <div style="font-size: 2.5rem; font-weight: bold;">${data.avgCGPA.toFixed(2)}</div>
        </div>
        <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
          <div style="font-size: 0.875rem; opacity: 0.9; margin-bottom: 0.5rem;">Avg Attendance</div>
          <div style="font-size: 2.5rem; font-weight: bold;">${data.avgAttendance.toFixed(1)}%</div>
        </div>
        <div style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); color: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
          <div style="font-size: 0.875rem; opacity: 0.9; margin-bottom: 0.5rem;">Placed Students</div>
          <div style="font-size: 2.5rem; font-weight: bold;">${data.placedCount}</div>
        </div>
      </div>
    `;
  }

  /**
   * Render recent students list
   */
  renderRecentStudents(containerId) {
    const container = document.getElementById(containerId);
    if (!this.dashboardData || !this.dashboardData.recentStudents) return;

    const students = this.dashboardData.recentStudents.slice(0, 5);
    let html = '<table style="width: 100%; border-collapse: collapse;">';
    html += '<thead><tr style="background: #f3f4f6; border-bottom: 2px solid #e5e7eb;">';
    html += '<th style="padding: 1rem; text-align: left; font-weight: 600;">Name</th>';
    html += '<th style="padding: 1rem; text-align: left; font-weight: 600;">College</th>';
    html += '<th style="padding: 1rem; text-align: left; font-weight: 600;">CGPA</th>';
    html += '<th style="padding: 1rem; text-align: left; font-weight: 600;">Status</th>';
    html += '</tr></thead><tbody>';

    students.forEach(student => {
      html += `<tr style="border-bottom: 1px solid #e5e7eb;">
        <td style="padding: 1rem;">${student.name}</td>
        <td style="padding: 1rem;">${student.college}</td>
        <td style="padding: 1rem;">${student.cgpa ? student.cgpa.toFixed(2) : 'N/A'}</td>
        <td style="padding: 1rem;">
          <span style="display: inline-block; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.875rem; background: ${this.getStatusColor(student.placement_status)}; color: white;">
            ${student.placement_status || 'Pending'}
          </span>
        </td>
      </tr>`;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
  }

  /**
   * Get status color for badge
   */
  getStatusColor(status) {
    const colors = {
      'Placed': '#43e97b',
      'Not Placed': '#f5576c',
      'Pending': '#ffd89b',
      'Internship': '#667eea',
    };
    return colors[status] || '#9ca3af';
  }

  /**
   * Render quick action buttons
   */
  renderQuickActions(containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
        <button onclick="window.location.href='/index.html#/students'" style="padding: 1rem; background: #667eea; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s;">
          View All Students
        </button>
        <button onclick="window.location.href='/index.html#/analytics'" style="padding: 1rem; background: #764ba2; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s;">
          View Analytics
        </button>
        <button onclick="window.location.href='/index.html#/reports'" style="padding: 1rem; background: #f5576c; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s;">
          Download Reports
        </button>
        <button onclick="auth.logout()" style="padding: 1rem; background: #9ca3af; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s;">
          Logout
        </button>
      </div>
    `;
  }

  /**
   * Initialize dashboard on page load
   */
  async initialize() {
    requireAuth();
    await this.loadDashboardData();
    this.renderQuickStats('quickStats');
    this.renderRecentStudents('recentStudents');
    this.renderQuickActions('quickActions');
  }
}

// Create global dashboard manager instance
const dashboardManager = new DashboardManager();
