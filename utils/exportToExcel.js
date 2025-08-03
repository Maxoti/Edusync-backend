const ExcelJS = require('exceljs');

async function generateFeeExcel(fees, res) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Fee Report');

  sheet.columns = [
    { header: 'Student Name', key: 'name', width: 25 },
    { header: 'Class', key: 'class', width: 15 },
    { header: 'Term', key: 'term', width: 15 },
    { header: 'Total Amount', key: 'total', width: 15 },
    { header: 'Amount Paid', key: 'paid', width: 15 },
    { header: 'Balance', key: 'balance', width: 15 },
  ];

  fees.forEach(fee => {
    sheet.addRow({
      name: fee.student.fullName,
      class: fee.student.className,
      term: fee.term,
      total: fee.totalAmount,
      paid: fee.amountPaid,
      balance: fee.balance
    });
  });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=fee_report.xlsx');

  await workbook.xlsx.write(res);
  res.end();
}

module.exports = generateFeeExcel;
