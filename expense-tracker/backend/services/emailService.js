// Email Service using Brevo (Sendinblue)
const axios = require('axios');

const sendBudgetAlert = async (totalExpenses, budgetLimit) => {
  // Early return if no API key configured
  if (!process.env.BREVO_API_KEY) {
    console.warn('Brevo key missing or not onfigured, skipping email');
    return;
  }

  try {
    const emailData = {
      sender: {
        name: 'Expense Tracker',
        email: process.env.SENDER_EMAIL 
      },
      to: [
        {
          email: process.env.RECIPIENT_EMAIL,
          name: 'Budget Manager'
        }
      ],
      subject: '⚠️ Budget Alert: Expenses Exceeded',
      htmlContent: `
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
              .alert { background: #ff6b6b; color: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
              .stats { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
              .stat-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
              .stat-label { font-weight: bold; }
              .footer { text-align: center; margin-top: 30px; color: #666; font-size: 0.9em; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>💰 Expense Tracker Alert</h1>
              </div>
              <div class="content">
                <div class="alert">
                  <h2>⚠️ Budget Exceeded!</h2>
                  <p>Your expenses have exceeded the budget limit.</p>
                </div>
                
                <div class="stats">
                  <h3>Budget Summary</h3>
                  <div class="stat-row">
                    <span class="stat-label">Budget Limit:</span>
                    <span>$${budgetLimit.toFixed(2)}</span>
                  </div>
                  <div class="stat-row">
                    <span class="stat-label">Total Expenses:</span>
                    <span style="color: #ff6b6b; font-weight: bold;">$${totalExpenses.toFixed(2)}</span>
                  </div>
                  <div class="stat-row">
                    <span class="stat-label">Over Budget:</span>
                    <span style="color: #ff6b6b; font-weight: bold;">$${(totalExpenses - budgetLimit).toFixed(2)}</span>
                  </div>
                  <div class="stat-row">
                    <span class="stat-label">Percentage:</span>
                    <span>${((totalExpenses / budgetLimit) * 100).toFixed(1)}%</span>
                  </div>
                </div>
                
                <p>Please review your expenses and consider adjusting your spending to stay within budget.</p>
                
                <div class="footer">
                  <p>This is an automated message from Expense Tracker</p>
                  <p>Sent on ${new Date().toLocaleString()}</p>
                </div>
              </div>
            </div>
          </body>
        </html>
      `
    };

    const response = await axios.post(
      'https://api.brevo.com/v3/smtp/email',
      emailData,
      {
        headers: {
          'accept': 'application/json',
          'api-key': process.env.BREVO_API_KEY,
          'content-type': 'application/json'
        }
      }
    );

    if (response.status === 201) {
      console.log('Email sent successfully:', response.data);
      return response.data;
    }
  } catch (error) {
    console.error('Email service error:', error.response?.data || error.message);
    throw error;
  }
};

module.exports = {
  sendBudgetAlert
};