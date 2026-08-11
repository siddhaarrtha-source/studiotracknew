import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Plus, Wrench, Upload, Image as ImageIcon, Sparkles, Check, RefreshCw } from 'lucide-react';
import { EquipmentCondition, EquipmentStatus, EquipmentItem } from '../../types';
import { storage, ref, uploadString, getDownloadURL } from '../../lib/firebase';

export const NewEquipmentModal: React.FC = () => {
  const { 
    isNewEquipmentModalOpen, 
    setIsNewEquipmentModalOpen, 
    editingEquipmentItem,
    setEditingEquipmentItem,
    addEquipmentItem, 
    updateEquipmentItem,
    categories 
  } = useApp();

  const isEditMode = !!editingEquipmentItem;

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [tag, setTag] = useState('');
  const [value, setValue] = useState('1500');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [warrantyExpiry, setWarrantyExpiry] = useState('');
  const [location, setLocation] = useState('Vault A - Shelf 1');
  const [condition, setCondition] = useState<EquipmentCondition>('excellent');
  const [status, setStatus] = useState<EquipmentStatus>('available');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  // Auto-generate Asset ID
  const generateAssetId = (catName: string) => {
    const catCode = catName ? catName.slice(0, 3).toUpperCase() : 'EQP';
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `ST-${catCode}-${randomNum}`;
  };

  useEffect(() => {
    if (categories.length > 0 && !category) {
      setCategory(categories[0].name);
    }
  }, [categories]);

  useEffect(() => {
    if (editingEquipmentItem) {
      setName(editingEquipmentItem.name || '');
      setCategory(editingEquipmentItem.category || categories[0]?.name || '');
      setBrand(editingEquipmentItem.brand || '');
      setModel(editingEquipmentItem.model || '');
      setSerialNumber(editingEquipmentItem.serialNumber || '');
      setTag(editingEquipmentItem.tag || '');
      setValue(editingEquipmentItem.value ? editingEquipmentItem.value.toString() : '0');
      setPurchaseDate(editingEquipmentItem.purchaseDate || new Date().toISOString().split('T')[0]);
      setWarrantyExpiry(editingEquipmentItem.warrantyExpiry || '');
      setLocation(editingEquipmentItem.location || '');
      setCondition(editingEquipmentItem.condition || 'excellent');
      setStatus(editingEquipmentItem.status || 'available');
      setImageUrl(editingEquipmentItem.imageUrl || '');
      setImagePreview(editingEquipmentItem.imageUrl || '');
    } else {
      // Reset defaults for new item
      setName('');
      setCategory(categories[0]?.name || 'Cameras & Bodies');
      setBrand('');
      setModel('');
      setSerialNumber(`SN-${Math.floor(100000 + Math.random() * 899999)}`);
      setTag(generateAssetId(categories[0]?.name || 'Cameras'));
      setValue('1800');
      
      const now = new Date();
      setPurchaseDate(now.toISOString().split('T')[0]);
      
      const nextYear = new Date(now.setFullYear(now.getFullYear() + 2));
      setWarrantyExpiry(nextYear.toISOString().split('T')[0]);
      
      setLocation('Vault A - Shelf 2');
      setCondition('excellent');
      setStatus('available');
      setImageUrl('https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80');
      setImagePreview('https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80');
      setImageFile(null);
    }
  }, [editingEquipmentItem, isNewEquipmentModalOpen, categories]);

  if (!isNewEquipmentModalOpen && !editingEquipmentItem) return null;

  const handleClose = () => {
    setIsNewEquipmentModalOpen(false);
    setEditingEquipmentItem(null);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawDataUrl = reader.result as string;
        const compressed = await compressImage(rawDataUrl, 800, 0.75);
        setImagePreview(compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRegenerateTag = () => {
    setTag(generateAssetId(category));
  };

  const compressImage = (dataUrl: string, maxDim = 800, quality = 0.75): Promise<string> => {
    return new Promise((resolve) => {
      if (!dataUrl || !dataUrl.startsWith('data:image')) {
        resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        } else {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsUploading(true);

    try {
      let finalImageUrl = imageUrl;

      // Handle image upload to Firebase Storage or compressed fallback
      if (imagePreview && imagePreview.startsWith('data:image')) {
        // Compress image data URL to ensure it never exceeds Firestore 1MB doc limit (~30-80KB)
        const compressedDataUrl = await compressImage(imagePreview, 800, 0.75);

        try {
          const uploadPromise = (async () => {
            const storageRef = ref(storage, `equipment/${Date.now()}_${tag}`);
            await uploadString(storageRef, compressedDataUrl, 'data_url');
            return await getDownloadURL(storageRef);
          })();

          const timeoutPromise = new Promise<string>((_, reject) =>
            setTimeout(() => reject(new Error('Storage upload timeout')), 3000)
          );

          finalImageUrl = await Promise.race([uploadPromise, timeoutPromise]);
        } catch (err) {
          console.warn('Firebase Storage upload fallback to compressed data URL:', err);
          finalImageUrl = compressedDataUrl; // Safe compressed fallback (< 100KB)
        }
      } else if (imagePreview) {
        finalImageUrl = imagePreview;
      }

      const qrData = JSON.stringify({ tag, name, serialNumber, category });
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}`;

      const equipmentPayload = {
        tag: tag || generateAssetId(category),
        name: name.trim(),
        category: category || categories[0]?.name || 'Cameras & Bodies',
        brand: brand || 'Generic / Pro',
        model: model || 'Standard Spec',
        serialNumber: serialNumber || `SN-${Math.floor(100000 + Math.random() * 899999)}`,
        status,
        condition,
        location: location || 'Studio General Storage',
        value: parseFloat(value) || 0,
        purchaseDate,
        warrantyExpiry: warrantyExpiry || purchaseDate,
        imageUrl: finalImageUrl,
        qrCodeUrl
      };

      if (isEditMode && editingEquipmentItem) {
        await updateEquipmentItem(editingEquipmentItem.id, equipmentPayload);
      } else {
        await addEquipmentItem(equipmentPayload);
      }

      handleClose();
    } catch (err) {
      console.error('Error submitting equipment item:', err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-gray-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">
                {isEditMode ? 'Edit Equipment Asset' : 'Register New Studio Equipment'}
              </h3>
              <p className="text-xs text-gray-500">
                {isEditMode ? 'Update equipment specification, status, or warranty' : 'Add new hardware item to Firestore database & storage'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto">
          
          {/* Photo & Image Section */}
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
            <label className="block font-bold text-gray-800 text-xs">Equipment Photo & Firebase Storage</label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-200 border border-gray-300 shrink-0 relative">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <ImageIcon className="w-8 h-8" />
                  </div>
                )}
              </div>

              <div className="space-y-2 flex-1 w-full">
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer px-3 py-1.5 bg-white border border-gray-300 hover:bg-gray-100 rounded-lg font-semibold text-gray-700 flex items-center gap-1.5 transition-colors">
                    <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Upload Local Photo</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageChange} 
                      className="hidden" 
                    />
                  </label>
                  <span className="text-[11px] text-gray-400">or enter image URL below</span>
                </div>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setImagePreview(e.target.value);
                  }}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs bg-white"
                />
              </div>
            </div>
          </div>

          {/* Asset ID & Basic Information */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">Equipment Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sony FX6 Cinema Camera"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1 flex items-center justify-between">
                <span>Asset ID (Tag) *</span>
                <button
                  type="button"
                  onClick={handleRegenerateTag}
                  className="text-[10px] text-[#2563EB] hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  <RefreshCw className="w-2.5 h-2.5" /> Auto
                </button>
              </label>
              <input
                type="text"
                required
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="ST-CAM-1092"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs font-mono font-bold text-[#2563EB] bg-blue-50/50"
              />
            </div>
          </div>

          {/* Category, Brand, Model */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (!isEditMode) setTag(generateAssetId(e.target.value));
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] bg-white text-xs font-medium"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Brand / Manufacturer</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Sony, RED, Arri, Canon"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Model / Specs</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g. ILME-FX6V"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs"
              />
            </div>
          </div>

          {/* Serial Number, Cost, Location */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Serial Number *</label>
              <input
                type="text"
                required
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="SN-9812401"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Purchase Cost ($ USD)</label>
              <input
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="3500"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Storage Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Vault A / Locker 4"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs"
              />
            </div>
          </div>

          {/* Dates: Purchase Date & Warranty Expiry */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Purchase Date</label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs bg-white"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Warranty Expiry Date</label>
              <input
                type="date"
                value={warrantyExpiry}
                onChange={(e) => setWarrantyExpiry(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs bg-white"
              />
            </div>
          </div>

          {/* Status & Condition */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Operational Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EquipmentStatus)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] bg-white text-xs font-medium"
              >
                <option value="available">Available (In Locker)</option>
                <option value="assigned">Assigned / Checked Out</option>
                <option value="maintenance">Maintenance / Under Repair</option>
                <option value="reserved">Reserved for Set</option>
                <option value="retired">Archived / Retired</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Hardware Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as EquipmentCondition)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] bg-white text-xs font-medium"
              >
                <option value="excellent">Excellent (Like New)</option>
                <option value="good">Good (Normal Wear)</option>
                <option value="fair">Fair (Minor Scratches)</option>
                <option value="needs_maintenance">Needs Maintenance</option>
                <option value="damaged">Damaged / Broken</option>
              </select>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="flex items-center gap-1.5 px-5 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl font-semibold shadow-xs cursor-pointer transition-colors disabled:opacity-50"
            >
              {isUploading ? (
                <span>Saving to Firestore...</span>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{isEditMode ? 'Save Changes' : 'Register Equipment'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
