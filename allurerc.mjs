import { defineConfig } from 'allure';

export default defineConfig({
  name: 'Automation Exercise — Final Task',
  output: './allure-report',
  plugins: {
    awesome: {
      options: {
        reportName: 'Automation Exercise — Final Task',
        singleFile: true,
        groupBy: ['epic', 'feature', 'story'],
      },
    },
  },
});