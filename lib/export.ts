import { TaxFormData } from "./form-data";
import { jsPDF } from "jspdf";

export function exportToJSON(formData: TaxFormData): void {
  const dataStr = JSON.stringify(formData, null, 2);
  const dataBlob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `tax-form-${new Date().toISOString().split("T")[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToPDF(formData: TaxFormData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPos = 20;

  // Add watermark
  doc.setFontSize(40);
  doc.setTextColor(200, 200, 200);
  doc.text("DEMO", pageWidth / 2, pageHeight / 2, { align: "center", angle: 45 });
  doc.text("NOT FOR TAX FILING", pageWidth / 2, pageHeight / 2 + 10, { align: "center", angle: 45 });
  doc.setTextColor(0, 0, 0);

  // Title
  doc.setFontSize(20);
  doc.text("Tax Form - SmartForms AI", pageWidth / 2, yPos, { align: "center" });
  yPos += 10;

  // Personal Information Section
  yPos += 5;
  doc.setFontSize(14);
  doc.text("Personal Information", 14, yPos);
  yPos += 8;
  doc.setFontSize(10);
  doc.text(`Name: ${formData.personalInfo.firstName} ${formData.personalInfo.lastName}`, 14, yPos);
  yPos += 6;
  doc.text(`SSN: ${formData.personalInfo.ssn}`, 14, yPos);
  yPos += 6;
  doc.text(`Date of Birth: ${formData.personalInfo.dateOfBirth}`, 14, yPos);
  yPos += 6;
  doc.text(`Filing Status: ${formData.personalInfo.filingStatus.replace(/_/g, " ").toUpperCase()}`, 14, yPos);
  yPos += 6;
  if (formData.personalInfo.dependents.length > 0) {
    doc.text(`Dependents: ${formData.personalInfo.dependents.length}`, 14, yPos);
    yPos += 6;
    formData.personalInfo.dependents.forEach((dep, idx) => {
      if (yPos > pageHeight - 20) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(`${idx + 1}. ${dep.name} (${dep.relationship})`, 20, yPos);
      yPos += 6;
    });
  }

  // Income Section
  if (yPos > pageHeight - 30) {
    doc.addPage();
    yPos = 20;
  }
  yPos += 5;
  doc.setFontSize(14);
  doc.text("Income Information", 14, yPos);
  yPos += 8;
  doc.setFontSize(10);

  // W-2 Income
  if (formData.income.w2Income.length > 0) {
    doc.text("W-2 Income:", 14, yPos);
    yPos += 6;
    formData.income.w2Income.forEach((w2, idx) => {
      if (yPos > pageHeight - 30) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(`${idx + 1}. ${w2.employerName}`, 20, yPos);
      yPos += 5;
      doc.text(`   Wages: $${w2.wages.toFixed(2)}`, 20, yPos);
      yPos += 5;
      doc.text(`   Federal Tax Withheld: $${w2.federalTaxWithheld.toFixed(2)}`, 20, yPos);
      yPos += 6;
    });
  }

  // 1099 Income
  if (formData.income.income1099.length > 0) {
    if (yPos > pageHeight - 30) {
      doc.addPage();
      yPos = 20;
    }
    doc.text("1099 Income:", 14, yPos);
    yPos += 6;
    formData.income.income1099.forEach((income, idx) => {
      if (yPos > pageHeight - 30) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(`${idx + 1}. ${income.type} - ${income.payerName}`, 20, yPos);
      yPos += 5;
      doc.text(`   Amount: $${income.amount.toFixed(2)}`, 20, yPos);
      yPos += 6;
    });
  }

  // Other Income
  if (yPos > pageHeight - 30) {
    doc.addPage();
    yPos = 20;
  }
  doc.text(`Interest Income: $${formData.income.interestIncome.toFixed(2)}`, 14, yPos);
  yPos += 6;
  doc.text(`Dividend Income: $${formData.income.dividendIncome.toFixed(2)}`, 14, yPos);
  yPos += 6;
  doc.text(`Other Income: $${formData.income.otherIncome.toFixed(2)}`, 14, yPos);
  yPos += 6;
  doc.setFontSize(12);
  doc.text(`Total Income: $${formData.income.totalIncome.toFixed(2)}`, 14, yPos);
  yPos += 10;

  // Deductions Section
  if (yPos > pageHeight - 30) {
    doc.addPage();
    yPos = 20;
  }
  doc.setFontSize(14);
  doc.text("Deductions", 14, yPos);
  yPos += 8;
  doc.setFontSize(10);
  doc.text(`Type: ${formData.deductions.type.toUpperCase()}`, 14, yPos);
  yPos += 6;
  doc.text(`Amount: $${formData.deductions.amount.toFixed(2)}`, 14, yPos);
  yPos += 10;

  // Credits Section
  if (yPos > pageHeight - 30) {
    doc.addPage();
    yPos = 20;
  }
  doc.setFontSize(14);
  doc.text("Tax Credits", 14, yPos);
  yPos += 8;
  doc.setFontSize(10);
  doc.text(`Total Credits: $${formData.credits.total.toFixed(2)}`, 14, yPos);
  yPos += 10;

  // Summary
  if (yPos > pageHeight - 30) {
    doc.addPage();
    yPos = 20;
  }
  doc.setFontSize(14);
  doc.text("Summary", 14, yPos);
  yPos += 8;
  doc.setFontSize(10);
  doc.text(`Estimated Tax: $${formData.estimatedTax.toFixed(2)}`, 14, yPos);
  yPos += 6;
  doc.text(`Estimated Refund: $${formData.estimatedRefund.toFixed(2)}`, 14, yPos);

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(
      `Page ${i} of ${totalPages} - SmartForms AI Demo - NOT FOR TAX FILING`,
      pageWidth / 2,
      pageHeight - 10,
      { align: "center" }
    );
  }

  doc.save(`tax-form-${new Date().toISOString().split("T")[0]}.pdf`);
}
