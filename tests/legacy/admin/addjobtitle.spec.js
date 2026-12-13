import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

import { loginpage } from '../../../pages/loginpage.po.js';
import { AdminJobTitlePage } from '../../../pages/adminjobtitlepage.po.js';
import logindata from '../../../testdata/login.json';
import jobtitledata from '../../../testdata/addjobtitle.json';

const { generateUniqueJobTitle } = require('../../../utilities/testDataUtils');

async function loginAndOpenAddJobTitlePage(page) {
  const login = new loginpage(page);
  const jobTitles = new AdminJobTitlePage(page);

  await login.launchURL();
  await login.loginWithCreds(logindata.username, logindata.password);
  await jobTitles.openJobTitlesAndAddForm();

  return jobTitles;
}

test('should create a job title with valid details', { tag: '@Raju' }, async ({ page }) => {
  const jobTitle = generateUniqueJobTitle();
  const jobTitles = await loginAndOpenAddJobTitlePage(page);

  await jobTitles.fillJobTitle(jobTitle);
  await jobTitles.fillDetails(jobtitledata.jobdescription, jobtitledata.notes);
  await jobTitles.save();

  await jobTitles.verifyJobTitleListPage();
  await jobTitles.verifyJobTitleVisible(jobTitle);
});

test('should not save when job title is empty', async ({ page }) => {
  const jobTitles = await loginAndOpenAddJobTitlePage(page);

  await jobTitles.save();

  await jobTitles.verifyRequiredValidation();
  await jobTitles.verifyNotOnJobTitleListPage();
});

test('should not save a duplicate job title', async ({ page }) => {
  const jobTitle = generateUniqueJobTitle('Duplicate Title');
  const jobTitles = await loginAndOpenAddJobTitlePage(page);

  await jobTitles.fillJobTitle(jobTitle);
  await jobTitles.save();
  await jobTitles.verifyJobTitleListPage();

  await jobTitles.openAddJobTitleForm();
  await jobTitles.fillJobTitle(jobTitle);
  await jobTitles.save();

  await jobTitles.verifyDuplicateValidation();
});

test('should upload a valid job specification file and show the file name', async ({ page }, testInfo) => {
  const jobTitle = generateUniqueJobTitle('Uploaded Job');
  const filePath = testInfo.outputPath('job-spec.pdf');
  fs.writeFileSync(filePath, '%PDF-1.4\n%sample pdf');

  const jobTitles = await loginAndOpenAddJobTitlePage(page);

  await jobTitles.fillJobTitle(jobTitle);
  await jobTitles.uploadSpecification(filePath);
  await jobTitles.verifyUploadedFileName(path.basename(filePath));

  await jobTitles.save();
  await jobTitles.verifyJobTitleListPage();
});

test('should allow cancel without saving the job title', async ({ page }) => {
  const jobTitle = generateUniqueJobTitle('Cancelled Job');
  const jobTitles = await loginAndOpenAddJobTitlePage(page);

  await jobTitles.fillJobTitle(jobTitle);
  await jobTitles.fillDetails(jobtitledata.jobdescription, '');
  await jobTitles.cancel();

  await jobTitles.verifyJobTitleListPage();
  await jobTitles.verifyJobTitleNotVisible(jobTitle);
});


