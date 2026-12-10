import React, { useState, useRef, useCallback } from 'react';
import { Upload, Download, FileSpreadsheet, CheckCircle, XCircle, X } from 'lucide-react';
import { api } from '../services/api';
import type { Product } from '../types';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: () => void;
}

const TEMPLATE_COLUMNS = [
  'sku',
  'name',
  'brand',
  'category_id',
  'price',
  'discount_price',
  'weight_or_size',
  'stock',
  'image_url',
  'description',
  'tier',
  'is_promo',
] as const;

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length < 2) return [];

  const parseRow = (row: string): string[] => {
    const fields: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < row.length && row[i + 1] === '"') {
            current += '"';
            i++; // skip escaped quote
          } else {
            inQuotes = false;
          }
        } else {
          current += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          fields.push(current.trim());
          current = '';
        } else {
          current += ch;
        }
      }
    }
    fields.push(current.trim());
    return fields;
  };

  const headers = parseRow(lines[0]);
  const results: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseRow(lines[i]);
    const record: Record<string, string> = {};
    headers.forEach((header, idx) => {
      record[header] = values[idx] ?? '';
    });
    results.push(record);
  }

  return results;
}

function csvRowToProduct(row: Record<string, string>): Partial<Product> {
  const product: Partial<Product> = {};
  if (row.sku) product.sku = row.sku;
  if (row.name) product.name = row.name;
  if (row.brand) product.brand = row.brand;
  if (row.category_id) product.categoryId = row.category_id;
  if (row.price) product.price = Number(row.price);
  if (row.discount_price) product.discountPrice = Number(row.discount_price);
  if (row.weight_or_size) product.weightOrSize = row.weight_or_size;
  if (row.stock) product.stock = Number(row.stock);
  if (row.image_url) product.imageUrl = row.image_url;
  if (row.description) product.description = row.description;
  if (row.tier === 'essential' || row.tier === 'premium') product.tier = row.tier;
  if (row.is_promo) product.isPromo = row.is_promo.toLowerCase() === 'true' || row.is_promo === '1';
  return product;
}

type ImportStage = 'upload' | 'preview' | 'importing' | 'done';

export default function BulkImportModal({ isOpen, onClose, onImportComplete }: BulkImportModalProps) {
  const [stage, setStage] = useState<ImportStage>('upload');
  const [parsedRows, setParsedRows] = useState<Record<string, string>[]>([]);
  const [fileName, setFileName] = useState('');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ inserted: number; errors: string[] } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reset = useCallback(() => {
    setStage('upload');
    setParsedRows([]);
    setFileName('');
    setProgress(0);
    setResult(null);
    setDragOver(false);
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const downloadTemplate = useCallback(() => {
    const header = TEMPLATE_COLUMNS.join(',');
    const exampleRow = [
      'SKU-001',
      'Contoh Produk',
      'Brand ABC',
      'cat-1',
      '15000',
      '12000',
      '500g',
      '100',
      'https://example.com/img.jpg',
      'Deskripsi produk contoh',
      'essential',
      'false',
    ].join(',');
    const csvContent = `${header}\n${exampleRow}\n`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'template_import_produk.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const processFile = useCallback((file: File) => {
    if (!file.name.endsWith('.csv')) {
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text !== 'string') return;
      const rows = parseCSV(text);
      setParsedRows(rows);
      setStage('preview');
    };
    reader.readAsText(file);
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleImport = useCallback(async () => {
    setStage('importing');
    setProgress(0);

    const products = parsedRows.map(csvRowToProduct);

    // Simulate progress for UX
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    try {
      const res = await api.products.bulkUpsert(products);
      clearInterval(progressInterval);
      setProgress(100);
      setResult(res);
      setStage('done');
      if (res.errors.length === 0) {
        onImportComplete();
      }
    } catch (err) {
      clearInterval(progressInterval);
      setProgress(100);
      setResult({
        inserted: 0,
        errors: [err instanceof Error ? err.message : 'Terjadi kesalahan tidak diketahui'],
      });
      setStage('done');
    }
  }, [parsedRows, onImportComplete]);

  if (!isOpen) return null;

  const previewHeaders = parsedRows.length > 0 ? Object.keys(parsedRows[0]) : [];
  const previewData = parsedRows.slice(0, 5);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleClose} />

      {/* Modal */}
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white/90 backdrop-blur-md border border-white/30 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">Import Produk Massal</h2>
              <p className="text-sm text-gray-500">Upload file CSV untuk menambah produk</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {/* Upload Stage */}
          {stage === 'upload' && (
            <div className="space-y-4">
              <button
                onClick={downloadTemplate}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors text-sm font-medium"
              >
                <Download className="w-4 h-4" />
                Download Template CSV
              </button>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`
                  flex flex-col items-center justify-center gap-3 p-10 rounded-2xl border-2 border-dashed cursor-pointer transition-all
                  ${
                    dragOver
                      ? 'border-emerald-400 bg-emerald-50/50'
                      : 'border-gray-300 hover:border-emerald-300 hover:bg-gray-50/50'
                  }
                `}
              >
                <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center">
                  <Upload className="w-7 h-7 text-gray-400" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-700">
                    Drag & drop file CSV di sini
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    atau klik untuk memilih file
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            </div>
          )}

          {/* Preview Stage */}
          {stage === 'preview' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                  <span className="text-sm font-medium text-gray-700">{fileName}</span>
                  <span className="text-xs text-gray-400">
                    ({parsedRows.length} baris)
                  </span>
                </div>
                <button
                  onClick={reset}
                  className="text-sm text-gray-500 hover:text-gray-700 underline"
                >
                  Ganti file
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-gray-50">
                      {previewHeaders.map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-medium text-gray-600 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, idx) => (
                      <tr key={idx} className="border-t border-gray-100">
                        {previewHeaders.map((h) => (
                          <td key={h} className="px-3 py-2 text-gray-700 whitespace-nowrap max-w-[150px] truncate">
                            {row[h]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {parsedRows.length > 5 && (
                <p className="text-xs text-gray-400 text-center">
                  Menampilkan 5 dari {parsedRows.length} baris
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={reset}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleImport}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/25"
                >
                  <Upload className="w-4 h-4" />
                  Import {parsedRows.length} Produk
                </button>
              </div>
            </div>
          )}

          {/* Importing Stage */}
          {stage === 'importing' && (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center animate-pulse">
                <Upload className="w-7 h-7 text-emerald-600" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-700">Mengimpor produk...</p>
                <p className="text-xs text-gray-400 mt-1">
                  {parsedRows.length} produk sedang diproses
                </p>
              </div>
              <div className="w-full max-w-xs">
                <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 text-center mt-2">{progress}%</p>
              </div>
            </div>
          )}

          {/* Done Stage */}
          {stage === 'done' && result && (
            <div className="space-y-4 py-4">
              {result.errors.length === 0 ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center">
                    <CheckCircle className="w-7 h-7 text-emerald-600" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-gray-800">Import Berhasil!</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {result.inserted} produk berhasil diimpor
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center">
                    <XCircle className="w-7 h-7 text-red-600" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-gray-800">
                      Import Selesai dengan Error
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {result.inserted} berhasil, {result.errors.length} error
                    </p>
                  </div>
                  <div className="w-full max-w-md space-y-1">
                    {result.errors.map((err, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 px-3 py-2 rounded-lg bg-red-50 text-xs text-red-700"
                      >
                        <XCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                        <span>{err}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-center pt-2">
                <button
                  onClick={handleClose}
                  className="px-5 py-2.5 rounded-xl bg-gray-100 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
