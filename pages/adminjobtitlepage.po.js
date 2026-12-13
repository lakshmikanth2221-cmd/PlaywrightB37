import { expect } from '@playwright/test';

export class AdminJobTitlePage {
  constructor(page) {
    this.page = page;

    this.adminMenu = page.locator('//a[@href="/web/index.php/admin/viewAdminModule"]');
    this.jobMenu = page.locator("//span[normalize-space(text())='Job']");
    this.jobTitlesMenu = page.getByRole('menuitem', { name: 'Job Titles' });
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.jobTitleInput = page.getByLabel(/job title/i);
    this.descriptionInput = page.getByPlaceholder(/type description here/i);
    this.notesInput = page.getByRole('textbox', { name: /add note/i });
    this.fileInput = page.locator('input[type="file"]');
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
  }

  async openJobTitlesPage() {
    await this.adminMenu.click();
    await this.jobMenu.click();
    await this.jobTitlesMenu.click();
  }

  async openAddJobTitleForm() {
    await this.addButton.click();
  }

  async openJobTitlesAndAddForm() {
    await this.openJobTitlesPage();
    await this.openAddJobTitleForm();
  }

  async fillJobTitle(jobTitle) {
    await this.jobTitleInput.fill(jobTitle);
  }

  async fillDetails(jobDescription, notes) {
    await this.descriptionInput.fill(jobDescription);
    await this.notesInput.fill(notes);
  }

  async uploadSpecification(filePath) {
    await this.fileInput.setInputFiles(filePath);
  }

  async save() {
    await this.saveButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }

  async verifyJobTitleListPage() {
    await expect(this.page).toHaveURL(/viewJobTitleList/);
  }

  async verifyNotOnJobTitleListPage() {
    await expect(this.page).not.toHaveURL(/viewJobTitleList/);
  }

  async verifyJobTitleVisible(jobTitle) {
    await expect(this.page.getByText(jobTitle)).toBeVisible();
  }

  async verifyJobTitleNotVisible(jobTitle) {
    await expect(this.page.getByText(jobTitle)).not.toBeVisible();
  }

  async verifyRequiredValidation() {
    await expect(this.page.getByText(/required/i).first()).toBeVisible();
  }

  async verifyDuplicateValidation() {
    await expect(this.page.getByText(/already exists|duplicate/i)).toBeVisible();
  }

  async verifyUploadedFileName(fileName) {
    await expect(this.page.getByText(fileName)).toBeVisible();
  }
}
