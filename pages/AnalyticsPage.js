export class AnalyticsPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Analytics Dashboard' });
    this.refreshButton = page.getByRole('button', { name: 'Refresh' });
    this.cardTitles = [
      'Partner API Calls & Telemetry',
      'E-Signature Lifecycle & Tracking',
      'Template Governance & Lifecycle',
      'Audit & Governance Incident Radar',
    ];
    this.ranges = ['Last 24 Hours', 'Last 7 Days', 'Last 30 Days', 'All Time'];
    this.links = ['Manage Partners', 'View Dashboard', 'Template Builder', 'Full Audit Log'];
  }

  async goto() {
    await this.page.goto('/admin');
  }

  cardTitle(title) {
    return this.page.getByText(title, { exact: true });
  }

  rangeButton(name) {
    return this.page.getByRole('button', { name, exact: true });
  }

  link(name) {
    return this.page.getByRole('link', { name });
  }
}