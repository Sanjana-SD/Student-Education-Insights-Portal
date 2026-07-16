/**
 * Reports Module
 * Handles report generation and export functionality (CSV, Excel, PDF)
 */

class ReportsManager {
  constructor() {
    this.exportFormats = ['csv', 'excel', 'pdf'];
  }

  /**
   * Generate and download CSV report
   */
  async exportCSV() {
    try {
      const response = await auth.fetch('/api/reports/export?format=csv');
      if (!response.ok) throw new Error('Failed to export CSV');
      
      const blob = await response.blob();
      this.downloadFile(blob, 'students_report.csv', 'text/csv');
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Failed to export CSV');
    }
  }

  /**
   * Generate and download Excel report
   */
  async exportExcel() {
    try {
      const response = await auth.fetch('/api/reports/export?format=excel');
      if (!response.ok) throw new Error('Failed to export Excel');
      
      const blob = await response.blob();
      this.downloadFile(blob, 'students_report.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    } catch (error) {
      console.error('Error exporting Excel:', error);
      alert('Failed to export Excel');
    }
  }

  /**
   * Generate and download PDF report
   */
  async exportPDF() {
    try {
      const response = await auth.fetch('/api/reports/export?format=pdf');
      if (!response.ok) throw new Error('Failed to export PDF');
      
      const blob = await response.blob();
      this.downloadFile(blob, 'students_report.pdf', 'application/pdf');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Failed to export PDF');
    }
  }

  /**
   * Generate filtered report based on analytics
   */
  async exportAnalyticsReport(format = 'pdf') {
    try {
      const response = await auth.fetch(`/api/reports/analytics?format=${format}`);
      if (!response.ok) throw new Error('Failed to export analytics report');
      
      const blob = await response.blob();
      const ext = format === 'excel' ? 'xlsx' : format;
      this.downloadFile(blob, `analytics_report.${ext}`, this.getMimeType(format));
    } catch (error) {
      console.error('Error exporting analytics report:', error);
      alert('Failed to export analytics report');
    }
  }

  /**
   * Helper: Download file from blob
   */
  downloadFile(blob, filename, mimeType) {
    const url = window.URL.createObjectURL(new Blob([blob], { type: mimeType }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  /**
   * Get MIME type for format
   */
  getMimeType(format) {
    const types = {
      csv: 'text/csv',
      excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      pdf: 'application/pdf',
    };
    return types[format] || 'application/octet-stream';
  }

  /**
   * Generate custom report with filters
   */
  async exportFiltered(filters = {}, format = 'csv') {
    try {
      const queryStr = new URLSearchParams({ ...filters, format }).toString();
      const response = await auth.fetch(`/api/reports/filtered?${queryStr}`);
      if (!response.ok) throw new Error('Failed to export filtered report');
      
      const blob = await response.blob();
      const ext = format === 'excel' ? 'xlsx' : format;
      this.downloadFile(blob, `filtered_report.${ext}`, this.getMimeType(format));
    } catch (error) {
      console.error('Error exporting filtered report:', error);
      alert('Failed to export filtered report');
    }
  }

  /**
   * Generate summary report
   */
  async exportSummaryReport(format = 'pdf') {
    try {
      const response = await auth.fetch(`/api/reports/summary?format=${format}`);
      if (!response.ok) throw new Error('Failed to export summary report');
      
      const blob = await response.blob();
      const ext = format === 'excel' ? 'xlsx' : format;
      this.downloadFile(blob, `summary_report.${ext}`, this.getMimeType(format));
    } catch (error) {
      console.error('Error exporting summary report:', error);
      alert('Failed to export summary report');
    }
  }

  /**
   * Generate college-wise report
   */
  async exportCollegeReport(college, format = 'excel') {
    try {
      const response = await auth.fetch(`/api/reports/college/${encodeURIComponent(college)}?format=${format}`);
      if (!response.ok) throw new Error('Failed to export college report');
      
      const blob = await response.blob();
      const ext = format === 'excel' ? 'xlsx' : format;
      this.downloadFile(blob, `${college}_report.${ext}`, this.getMimeType(format));
    } catch (error) {
      console.error('Error exporting college report:', error);
      alert('Failed to export college report');
    }
  }

  /**
   * Get report preview (summary stats)
   */
  async getReportPreview() {
    try {
      const response = await auth.fetch('/api/reports/preview');
      if (!response.ok) throw new Error('Failed to fetch report preview');
      return await response.json();
    } catch (error) {
      console.error('Error fetching report preview:', error);
      return null;
    }
  }
}

// Create global reports manager instance
const reportsManager = new ReportsManager();
