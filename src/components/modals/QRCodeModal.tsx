import React, { useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Printer, Download, QrCode, Tag, ShieldCheck, MapPin } from 'lucide-react';

export const QRCodeModal: React.FC = () => {
  const { qrModalItem, setQrModalItem } = useApp();
  const printRef = useRef<HTMLDivElement>(null);

  if (!qrModalItem) return null;

  const qrData = JSON.stringify({
    assetId: qrModalItem.tag,
    name: qrModalItem.name,
    category: qrModalItem.category,
    serialNumber: qrModalItem.serialNumber,
    location: qrModalItem.location
  });

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrData)}`;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = qrImageUrl;
    a.download = `QR-${qrModalItem.tag}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full border border-gray-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-[#2563EB]" />
            <h3 className="font-bold text-gray-900 text-sm">Asset QR Tag Label</h3>
          </div>
          <button
            onClick={() => setQrModalItem(null)}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-center">
          <div 
            ref={printRef}
            className="p-6 bg-white border-2 border-dashed border-gray-300 rounded-2xl space-y-3 shadow-2xs max-w-xs mx-auto"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <div className="text-left">
                <div className="text-[10px] uppercase tracking-wider font-extrabold text-blue-600">STUDIOTRACK ASSET</div>
                <div className="text-xs font-black text-gray-900 truncate max-w-[160px]">{qrModalItem.name}</div>
              </div>
              <span className="font-mono text-xs font-bold text-gray-800 bg-gray-100 px-2 py-0.5 rounded">
                {qrModalItem.tag}
              </span>
            </div>

            <div className="w-48 h-48 mx-auto bg-gray-50 p-2 rounded-xl border border-gray-200 flex items-center justify-center">
              <img
                src={qrImageUrl}
                alt={`QR code for ${qrModalItem.tag}`}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="text-[11px] text-gray-500 space-y-1 text-left pt-1 border-t border-gray-100">
              <div className="flex justify-between">
                <span className="text-gray-400 font-semibold">Serial:</span>
                <span className="font-mono font-bold text-gray-800">{qrModalItem.serialNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-semibold">Location:</span>
                <span className="font-bold text-gray-800">{qrModalItem.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-semibold">Category:</span>
                <span className="font-bold text-gray-800">{qrModalItem.category}</span>
              </div>
            </div>
          </div>

          <p className="text-xs text-gray-400">
            Scan with any mobile device or StudioTrack barcode reader for quick checkout verification.
          </p>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download Image</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print Asset Label</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
