import PDFDocument from 'pdfkit';

/**
 * Controller to export carbon footprint data as a PDF document.
 * Generates dynamic visual document stream direct to response.
 */
export async function exportPDFReport(req, res) {
  const { stats, activities, dateRange, user } = req.body;

  try {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=EcoTrack-Report-${dateRange || 'Summary'}.pdf`);

    doc.pipe(res);

    // Decorative Header block
    doc.rect(0, 0, doc.page.width, 110).fill('#10b981'); // Emerald-500
    doc.fillColor('#ffffff').fontSize(24).text('EcoTrack Carbon Analytics', 50, 30, { bold: true });
    doc.fontSize(11).text(`Account User: ${user?.name || user?.email || 'N/A'} | Date Interval: ${dateRange || 'All Records'}`, 50, 65);

    // Footprint Core Stats
    doc.fillColor('#1f2937').fontSize(16).text('Environmental Impact Summary', 50, 140, { underline: true });
    
    // Grid alignment
    doc.fontSize(11);
    doc.fillColor('#4b5563').text('Cumulative Carbon Footprint:', 50, 175);
    doc.fillColor('#10b981').fontSize(13).text(`${(stats?.monthlyTotal || 0).toFixed(1)} kg CO2`, 230, 173, { bold: true });
    
    doc.fontSize(11);
    doc.fillColor('#4b5563').text('Eco Sustainability Score:', 50, 198);
    doc.fillColor('#0ea5e9').fontSize(13).text(`${stats?.sustainabilityScore || 0} / 100`, 230, 196, { bold: true });

    doc.fontSize(11);
    doc.fillColor('#4b5563').text('Projected Annual Emissions:', 50, 221);
    doc.fillColor('#1f2937').fontSize(12).text(`${(stats?.annualEstimate || 0).toFixed(1)} kg CO2`, 230, 219);

    // Category Emissions Breakdown Table
    doc.fontSize(15).fillColor('#1f2937').text('Emission Breakdown by Category', 50, 260, { underline: true });
    
    let currentY = 290;
    const categories = ['transportation', 'energy', 'water', 'food', 'waste'];
    categories.forEach(cat => {
      const co2 = stats?.breakdown?.[cat] || 0;
      const pct = stats?.monthlyTotal > 0 ? Math.round((co2 / stats.monthlyTotal) * 100) : 0;
      
      doc.fontSize(11).fillColor('#4b5563').text(`${cat.charAt(0).toUpperCase() + cat.slice(1)}:`, 50, currentY);
      doc.fillColor('#1f2937').text(`${co2.toFixed(2)} kg CO2 (${pct}%)`, 200, currentY, { bold: true });
      
      // Draw small status bar
      doc.rect(350, currentY + 1, Math.max(1, Math.min(150, pct * 1.5)), 8).fill('#10b981');
      
      currentY += 20;
    });

    // Recent Activities Table
    currentY += 15;
    doc.fillColor('#1f2937').fontSize(15).text('Carbon Log (Sample)', 50, currentY, { underline: true });
    currentY += 25;

    // Table Header
    doc.fontSize(9).fillColor('#6b7280');
    doc.text('Date', 50, currentY);
    doc.text('Category', 130, currentY);
    doc.text('Details', 220, currentY);
    doc.text('Emissions (kg CO2)', 440, currentY);
    doc.moveTo(50, currentY + 12).lineTo(540, currentY + 12).stroke('#e5e7eb');
    
    currentY += 18;
    doc.fillColor('#1f2937');
    const logList = activities?.slice(0, 10) || [];
    
    if (logList.length === 0) {
      doc.text('No logged activity records found in search parameters.', 50, currentY);
      currentY += 18;
    } else {
      logList.forEach(act => {
        if (currentY > 700) {
          doc.addPage();
          currentY = 50;
        }
        doc.text(act.date || '', 50, currentY);
        doc.text((act.category || '').toUpperCase(), 130, currentY);
        doc.text(`${act.type} (${act.value} ${act.unit})`, 220, currentY, { width: 210 });
        doc.text(parseFloat(act.co2Emitted || 0).toFixed(2), 440, currentY, { align: 'right', width: 80 });
        currentY += 18;
      });
    }

    // AI Tips Footer block
    if (currentY > 580) {
      doc.addPage();
      currentY = 50;
    }
    currentY += 20;
    doc.fillColor('#059669').fontSize(14).text('EcoTrack AI Sustainability Action Plan', 50, currentY, { underline: true });
    currentY += 20;

    const tips = stats?.aiRecommendations || [
      { text: "Reduce short car drives. Transportation accounts for a high share of community emissions." },
      { text: "Transition your electricity usage. Solar options can nullify utility production coefficients." },
      { text: "Introduce waste composting. Diversion from standard disposal offsets active methane releases." }
    ];

    doc.fillColor('#374151').fontSize(10);
    tips.forEach(tip => {
      const text = typeof tip === 'string' ? tip : (tip.text || '');
      doc.text(`• ${text}`, 50, currentY, { width: 490 });
      currentY += 28;
    });

    doc.end();
  } catch (err) {
    console.error('PDF Document generation error:', err);
    res.status(500).json({ error: 'System error exporting PDF summary.' });
  }
}

/**
 * Controller to export carbon footprint data as a downloadable CSV.
 */
export function exportCSVReport(req, res) {
  const { activities, dateRange } = req.body;

  try {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=EcoTrack-Report-${dateRange || 'Summary'}.csv`);

    // CSV structure
    let csv = 'Date,Category,Activity Type,Input Value,Unit,CO2 Emitted (kg)\n';

    if (activities && Array.isArray(activities)) {
      activities.forEach(act => {
        const date = act.date || '';
        const category = act.category || '';
        const type = act.type || '';
        const value = act.value || 0;
        const unit = act.unit || '';
        const co2 = act.co2Emitted || 0;
        
        // Clean values for CSV inclusion
        csv += `"${date}","${category}","${type.replace(/"/g, '""')}",${value},"${unit}",${co2}\n`;
      });
    }

    return res.send(csv);
  } catch (err) {
    console.error('CSV export error:', err);
    res.status(500).json({ error: 'System error exporting CSV logs.' });
  }
}
