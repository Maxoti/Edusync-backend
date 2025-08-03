const PDFDocument = require('pdfkit');

function generateFeePDF(fees, res) {
  const doc = new PDFDocument({ margin: 30 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=fee_report.pdf');

  doc.pipe(res);

  doc.fontSize(16).text('EduSync Fee Report', { align: 'center' });
  doc.moveDown();

  fees.forEach((fee, index) => {
    doc.fontSize(12).text(
      `${index + 1}. Student: ${fee.student.fullName} | Class: ${fee.student.className} | Term: ${fee.term}\n   Total: KES ${fee.totalAmount} | Paid: KES ${fee.amountPaid} | Balance: KES ${fee.balance}`
    );
    doc.moveDown(0.5);
  });

  doc.end();
}

module.exports = generateFeePDF;
