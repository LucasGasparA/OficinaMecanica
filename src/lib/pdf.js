import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { SHOP_CONFIG } from '../config/shop'
import { formatCurrency, formatDate } from '../utils/formatters'
import { calcTotal, genOsNum } from '../utils/osHelpers'

const COLORS = {
  black:      [10, 10, 10],
  darkGray:   [60, 60, 60],
  midGray:    [120, 120, 120],
  lightGray:  [200, 200, 200],
  ultraLight: [245, 245, 245],
  white:      [255, 255, 255],
  accent:     [30, 30, 30],    // dark rule lines
}

function addHeader(doc, os, isQuotation) {
  const title = isQuotation ? 'ORÇAMENTO' : 'ORDEM DE SERVIÇO'
  const W = doc.internal.pageSize.getWidth()

  // Top rule
  doc.setFillColor(...COLORS.black)
  doc.rect(0, 0, W, 12, 'F')

  // Company name
  doc.setTextColor(...COLORS.white)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text(SHOP_CONFIG.name, 14, 8.5)

  // Document type on right
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(title, W - 14, 8.5, { align: 'right' })

  // OS number + date
  doc.setTextColor(...COLORS.darkGray)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(`${SHOP_CONFIG.phone}  ·  ${SHOP_CONFIG.address}`, 14, 18)
  doc.text(`Emitido em: ${new Date().toLocaleString('pt-BR')}`, W - 14, 18, { align: 'right' })

  // Thin rule
  doc.setDrawColor(...COLORS.lightGray)
  doc.setLineWidth(0.3)
  doc.line(14, 21, W - 14, 21)

  // Big OS number
  doc.setTextColor(...COLORS.black)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text(genOsNum(os.num), 14, 30)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...COLORS.darkGray)
  if (isQuotation) {
    doc.text(`Validade: ${SHOP_CONFIG.quotationValidityDays} dias a partir da emissão`, 14, 36)
  } else {
    doc.text(`Data de abertura: ${formatDate(os.createdAt)}`, 14, 36)
  }

  return 42 // next Y
}

function addInfoBlock(doc, y, client, vehicle) {
  const W = doc.internal.pageSize.getWidth()
  const half = (W - 28) / 2

  // Client box
  doc.setFillColor(...COLORS.ultraLight)
  doc.roundedRect(14, y, half, 24, 2, 2, 'F')

  // Vehicle box
  doc.roundedRect(14 + half + 4, y, half, 24, 2, 2, 'F')

  const label = (x, y2, text) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7)
    doc.setTextColor(...COLORS.midGray)
    doc.text(text.toUpperCase(), x, y2)
  }
  const value = (x, y2, text) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(...COLORS.black)
    doc.text(text || '—', x, y2)
  }

  label(18, y + 6,  'Cliente')
  value(18, y + 11, client?.name || '—')
  label(18, y + 17, 'Telefone')
  value(18, y + 22, client?.phone || '—')

  const x2 = 14 + half + 8
  label(x2, y + 6,  'Veículo')
  value(x2, y + 11, vehicle?.model || '—')
  label(x2, y + 17, 'Placa  ·  Ano  ·  KM')
  value(x2, y + 22, `${vehicle?.plate || '—'}   ·   ${vehicle?.year || '—'}   ·   ${parseInt(vehicle?.km || 0).toLocaleString('pt-BR')} km`)

  return y + 30
}

function addItemsTable(doc, y, items) {
  const services = items.filter((i) => i.type === 'servico')
  const parts    = items.filter((i) => i.type === 'peca')

  const tableStyle = {
    theme: 'plain',
    styles:       { fontSize: 9, cellPadding: 3, textColor: COLORS.darkGray },
    headStyles:   { fillColor: COLORS.black, textColor: COLORS.white, fontStyle: 'bold', fontSize: 8 },
    alternateRowStyles: { fillColor: COLORS.ultraLight },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { cellWidth: 18, halign: 'center' },
      2: { cellWidth: 28, halign: 'right' },
      3: { cellWidth: 30, halign: 'right' },
    },
    margin: { left: 14, right: 14 },
  }

  const buildRows = (arr) =>
    arr.map((i) => [
      i.desc,
      String(parseFloat(i.qty) || 0),
      formatCurrency(parseFloat(i.unitPrice) || 0),
      formatCurrency((parseFloat(i.qty) || 0) * (parseFloat(i.unitPrice) || 0)),
    ])

  if (services.length) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.setTextColor(...COLORS.midGray)
    doc.text('SERVIÇOS', 14, y + 4)
    autoTable(doc, {
      ...tableStyle,
      startY: y + 6,
      head: [['Descrição', 'Qtd', 'Valor Unit.', 'Subtotal']],
      body: buildRows(services),
    })
    y = doc.lastAutoTable.finalY + 4
  }

  if (parts.length) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.setTextColor(...COLORS.midGray)
    doc.text('PEÇAS E MATERIAIS', 14, y + 4)
    autoTable(doc, {
      ...tableStyle,
      startY: y + 6,
      head: [['Descrição', 'Qtd', 'Valor Unit.', 'Subtotal']],
      body: buildRows(parts),
    })
    y = doc.lastAutoTable.finalY + 4
  }

  return y
}

function addTotal(doc, y, total) {
  const W = doc.internal.pageSize.getWidth()
  doc.setFillColor(...COLORS.black)
  doc.roundedRect(W - 14 - 80, y, 80, 14, 2, 2, 'F')
  doc.setTextColor(...COLORS.white)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text('TOTAL GERAL', W - 14 - 74, y + 5.5)
  doc.setFontSize(12)
  doc.text(formatCurrency(total), W - 14 - 4, y + 10, { align: 'right' })
  return y + 20
}

function addObservations(doc, y, text) {
  if (!text?.trim()) return y
  const W = doc.internal.pageSize.getWidth()
  doc.setFillColor(...COLORS.ultraLight)
  doc.roundedRect(14, y, W - 28, 6, 1, 1, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.5)
  doc.setTextColor(...COLORS.midGray)
  doc.text('OBSERVAÇÕES / DIAGNÓSTICO', 18, y + 4)
  y += 8
  const lines = doc.splitTextToSize(text, W - 32)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...COLORS.darkGray)
  doc.text(lines, 18, y + 4)
  return y + lines.length * 5 + 4
}

function addSignatureBlock(doc, y) {
  const W = doc.internal.pageSize.getWidth()
  const mid = W / 2
  doc.setDrawColor(...COLORS.lightGray)
  doc.setLineWidth(0.4)
  doc.line(14,      y + 20, mid - 10, y + 20)
  doc.line(mid + 10, y + 20, W - 14,  y + 20)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(...COLORS.midGray)
  doc.text('Assinatura do Cliente', 14,      y + 25)
  doc.text('Assinatura da Oficina', mid + 10, y + 25)
}

function addFooter(doc) {
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  doc.setFillColor(...COLORS.black)
  doc.rect(0, H - 8, W, 8, 'F')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.setTextColor(...COLORS.white)
  doc.text(SHOP_CONFIG.name, 14, H - 2.5)
  doc.text(`${SHOP_CONFIG.email}  ·  CNPJ: ${SHOP_CONFIG.cnpj}`, W - 14, H - 2.5, { align: 'right' })
}

/**
 * Generates and downloads an OS or Quotation PDF.
 * @param {'os'|'orcamento'} type
 */
export function buildOsPdf(os, client, vehicle, type = 'os') {
  const isQuotation = type === 'orcamento'
  const doc  = new jsPDF({ unit: 'mm', format: 'a4' })
  const total = calcTotal(os.items)

  let y = addHeader(doc, os, isQuotation)
  y = addInfoBlock(doc, y, client, vehicle)
  y = addItemsTable(doc, y, os.items)
  y = addTotal(doc, y, total)
  y = addObservations(doc, y, os.observations)
  addSignatureBlock(doc, y)
  addFooter(doc)

  const filename = `${isQuotation ? 'orcamento' : 'os'}_${genOsNum(os.num)}.pdf`
  doc.save(filename)
}
