// Enterprise Print Service - Patient records, reports, and medical documents
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

class PrintService {
  constructor() {
    this.defaultSettings = {
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
      precision: 2
    };
  }

  // Generate patient summary PDF
  async generatePatientSummary(patient, options = {}) {
    try {
      const pdf = new jsPDF(this.defaultSettings);
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let yPosition = 20;

      // Header
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('PATIENT SUMMARY', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      // Organization info
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Kleeoh Enterprise Medical Platform', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 10;

      // Patient basic info
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('PATIENT INFORMATION', 20, yPosition);
      yPosition += 10;

      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');

      const patientInfo = [
        `Name: ${patient.title || ''} ${patient.firstName || ''} ${patient.lastName || ''}`,
        `UHID: ${patient.uhid || 'N/A'}`,
        `Date of Birth: ${this.formatDate(patient.dateOfBirth)}`,
        `Gender: ${patient.gender || 'N/A'}`,
        `Phone: ${patient.phone || 'N/A'}`,
        `Email: ${patient.email || 'N/A'}`,
        `Address: ${patient.address || 'N/A'}`
      ];

      patientInfo.forEach(info => {
        pdf.text(info, 20, yPosition);
        yPosition += 6;
      });

      yPosition += 10;

      // Insurance information
      if (patient.insuranceStatus) {
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('INSURANCE INFORMATION', 20, yPosition);
        yPosition += 10;

        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Insurance Status: ${patient.insuranceStatus}`, 20, yPosition);
        yPosition += 6;
      }

      // Emergency contact
      if (patient.emergencyContact) {
        yPosition += 5;
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('EMERGENCY CONTACT', 20, yPosition);
        yPosition += 10;

        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Name: ${patient.emergencyContact.name || 'N/A'}`, 20, yPosition);
        yPosition += 6;
        pdf.text(`Relationship: ${patient.emergencyContact.relationship || 'N/A'}`, 20, yPosition);
        yPosition += 6;
        pdf.text(`Phone: ${patient.emergencyContact.phone || 'N/A'}`, 20, yPosition);
        yPosition += 10;
      }

      // Alerts and flags
      if (patient.alerts && patient.alerts.length > 0) {
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(255, 0, 0); // Red color for alerts
        pdf.text('MEDICAL ALERTS', 20, yPosition);
        pdf.setTextColor(0, 0, 0); // Reset to black
        yPosition += 10;

        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'normal');
        patient.alerts.forEach(alert => {
          pdf.setTextColor(255, 0, 0);
          pdf.text(`⚠ ${alert.message}`, 20, yPosition);
          pdf.setTextColor(0, 0, 0);
          yPosition += 6;
        });
        yPosition += 5;
      }

      // Footer
      const currentDate = new Date().toLocaleDateString();
      const currentTime = new Date().toLocaleTimeString();
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'italic');
      pdf.text(`Generated on ${currentDate} at ${currentTime}`, 20, pageHeight - 20);
      pdf.text(`Page 1 of 1`, pageWidth - 30, pageHeight - 20);

      return pdf;
    } catch (error) {
      console.error('Error generating patient summary PDF:', error);
      throw new Error('Failed to generate patient summary');
    }
  }

  // Generate patient timeline report
  async generateTimelineReport(patient, timeline, options = {}) {
    try {
      const pdf = new jsPDF(this.defaultSettings);
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let yPosition = 20;

      // Header
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text('PATIENT TIMELINE REPORT', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      // Patient info
      pdf.setFontSize(12);
      pdf.text(`Patient: ${patient.firstName} ${patient.lastName} (${patient.uhid})`, 20, yPosition);
      yPosition += 10;

      // Timeline events
      if (timeline && timeline.length > 0) {
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('MEDICAL TIMELINE', 20, yPosition);
        yPosition += 10;

        timeline.forEach((event, index) => {
          // Check if we need a new page
          if (yPosition > pageHeight - 40) {
            pdf.addPage();
            yPosition = 20;
          }

          pdf.setFontSize(11);
          pdf.setFont('helvetica', 'bold');
          pdf.text(`${this.formatDate(event.date)} - ${event.title}`, 20, yPosition);
          yPosition += 6;

          pdf.setFont('helvetica', 'normal');
          pdf.text(event.description || 'No description', 25, yPosition);
          yPosition += 8;
        });
      }

      return pdf;
    } catch (error) {
      console.error('Error generating timeline report:', error);
      throw new Error('Failed to generate timeline report');
    }
  }

  // Generate medication list
  async generateMedicationList(patient, medications, options = {}) {
    try {
      const pdf = new jsPDF(this.defaultSettings);
      const pageWidth = pdf.internal.pageSize.getWidth();
      let yPosition = 20;

      // Header
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text('CURRENT MEDICATIONS', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      // Patient info
      pdf.setFontSize(12);
      pdf.text(`Patient: ${patient.firstName} ${patient.lastName}`, 20, yPosition);
      yPosition += 6;
      pdf.text(`DOB: ${this.formatDate(patient.dateOfBirth)}`, 20, yPosition);
      yPosition += 15;

      // Medications
      if (medications && medications.length > 0) {
        medications.forEach((med, index) => {
          pdf.setFontSize(12);
          pdf.setFont('helvetica', 'bold');
          pdf.text(`${index + 1}. ${med.name}`, 20, yPosition);
          yPosition += 6;

          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'normal');
          pdf.text(`   Dosage: ${med.dosage}`, 25, yPosition);
          yPosition += 5;
          pdf.text(`   Frequency: ${med.frequency}`, 25, yPosition);
          yPosition += 5;
          pdf.text(`   Instructions: ${med.instructions || 'None'}`, 25, yPosition);
          yPosition += 10;
        });
      } else {
        pdf.setFontSize(11);
        pdf.text('No current medications on record.', 20, yPosition);
      }

      return pdf;
    } catch (error) {
      console.error('Error generating medication list:', error);
      throw new Error('Failed to generate medication list');
    }
  }

  // Print patient record from DOM element
  async printPatientRecord(elementId, options = {}) {
    try {
      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error(`Element with ID '${elementId}' not found`);
      }

      // Hide non-printable elements
      this.hideNonPrintableElements();

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        ...options.html2canvasOptions
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF(this.defaultSettings);

      const imgWidth = 210; // A4 width in mm
      const pageHeight = 295; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add additional pages if needed
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Restore non-printable elements
      this.showNonPrintableElements();

      return pdf;
    } catch (error) {
      this.showNonPrintableElements(); // Ensure elements are restored
      console.error('Error printing patient record:', error);
      throw new Error('Failed to print patient record');
    }
  }

  // Generate QR code for patient
  generatePatientQR(patient, qrData) {
    const pdf = new jsPDF(this.defaultSettings);
    const pageWidth = pdf.internal.pageSize.getWidth();
    let yPosition = 20;

    // Header
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('PATIENT QR CODE', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 20;

    // Patient info
    pdf.setFontSize(12);
    pdf.text(`Patient: ${patient.firstName} ${patient.lastName}`, 20, yPosition);
    yPosition += 8;
    pdf.text(`UHID: ${patient.uhid}`, 20, yPosition);
    yPosition += 20;

    // QR Code (placeholder - would use actual QR generation library)
    pdf.setFontSize(10);
    pdf.text('QR Code would be generated here', 20, yPosition);
    yPosition += 40;

    // Instructions
    pdf.setFontSize(10);
    pdf.text('Scan this QR code to access patient emergency information.', 20, yPosition);

    return pdf;
  }

  // Utility methods
  formatDate(dateString) {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return 'Invalid Date';
    }
  }

  hideNonPrintableElements() {
    const nonPrintable = document.querySelectorAll('.no-print, .speed-dial, .fab, .print-button');
    nonPrintable.forEach(el => {
      el.style.display = 'none';
    });
  }

  showNonPrintableElements() {
    const nonPrintable = document.querySelectorAll('.no-print, .speed-dial, .fab, .print-button');
    nonPrintable.forEach(el => {
      el.style.display = '';
    });
  }

  // Save PDF to file
  async savePDF(pdf, filename) {
    try {
      pdf.save(filename);
    } catch (error) {
      console.error('Error saving PDF:', error);
      throw new Error('Failed to save PDF');
    }
  }

  // Print PDF directly
  async printPDF(pdf) {
    try {
      const pdfBlob = pdf.output('blob');
      const pdfUrl = URL.createObjectURL(pdfBlob);

      const printWindow = window.open(pdfUrl);
      printWindow.onload = () => {
        printWindow.print();
        setTimeout(() => {
          printWindow.close();
          URL.revokeObjectURL(pdfUrl);
        }, 1000);
      };
    } catch (error) {
      console.error('Error printing PDF:', error);
      throw new Error('Failed to print PDF');
    }
  }

  // Email PDF (would integrate with email service)
  async emailPDF(pdf, emailOptions) {
    try {
      const pdfBlob = pdf.output('blob');
      // This would integrate with your email service
      console.log('Email PDF functionality would be implemented here', emailOptions);
      throw new Error('Email service not implemented');
    } catch (error) {
      console.error('Error emailing PDF:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const printService = new PrintService();

// Export individual functions for convenience
export const {
  generatePatientSummary,
  generateTimelineReport,
  generateMedicationList,
  printPatientRecord,
  generatePatientQR,
  savePDF,
  printPDF,
  emailPDF
} = printService;

export default printService;