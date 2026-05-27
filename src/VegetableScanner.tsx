import { useState, useRef, useCallback } from "react";
import { useMutation, useAction } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

interface ScanResult {
  vegetable: string;
  confidence: number;
  estimatedWeight: number;
  weightUnit: string;
  volume: number;
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  notes: string;
  isUnknown?: boolean;
  count: number;
  individualWeight: number;
  type: string;
}

export function VegetableScanner() {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateUploadUrl = useMutation(api.vegetables.generateUploadUrl);
  const analyzeImage = useAction(api.vegetables.analyzeVegetableImage);
  const initializeData = useMutation(api.vegetables.initializeVegetableData);

  // Initialize produce data on first load
  useState(() => {
    initializeData().catch(console.error);
  });

  const handleImageSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setScanResult(null);
    }
  }, []);

  const handleScan = async () => {
    if (!selectedImage) {
      toast.error("Please select an image first");
      return;
    }

    setIsScanning(true);
    setScanResult(null);

    try {
      // Step 1: Get upload URL
      const uploadUrl = await generateUploadUrl();

      // Step 2: Upload the image
      const uploadResponse = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": selectedImage.type },
        body: selectedImage,
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload image");
      }

      const { storageId } = await uploadResponse.json();

      // Step 3: Analyze the image
      const result = await analyzeImage({ imageId: storageId });
      setScanResult(result);
      
      if (result.isUnknown) {
        toast.warning(`Unable to identify item with confidence`);
      } else {
        const countText = result.count > 1 ? ` (${result.count} items)` : "";
        const typeEmoji = result.type === "fruit" ? "🍎" : "🥬";
        toast.success(`${typeEmoji} Detected: ${result.vegetable}${countText} (${result.confidence}% confidence)`);
      }

    } catch (error) {
      console.error("Scan error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to scan image");
    } finally {
      setIsScanning(false);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setPreviewUrl(null);
    setScanResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const getTypeEmoji = (type: string) => {
    return type === "fruit" ? "🍎" : "🥬";
  };

  return (
    <div className="space-y-6">
      {/* Image Upload Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">📷 Capture or Upload Image</h2>
        
        <div className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageSelect}
            className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-hover dark:file:bg-green-600 dark:hover:file:bg-green-700"
          />
          
          {previewUrl && (
            <div className="relative">
              <img
                src={previewUrl}
                alt="Selected item"
                className="max-w-full h-auto max-h-96 rounded-lg border border-gray-200 dark:border-gray-600"
              />
              <button
                onClick={handleReset}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-4">
          <button
            onClick={handleScan}
            disabled={!selectedImage || isScanning}
            className="flex-1 bg-primary text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors dark:bg-green-600 dark:hover:bg-green-700"
          >
            {isScanning ? (
              <span className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Analyzing...
              </span>
            ) : (
              "🔍 Scan Item"
            )}
          </button>
          
          {(selectedImage || scanResult) && (
            <button
              onClick={handleReset}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Scan Results */}
      {scanResult && (
        <div className={`rounded-lg shadow-sm border p-6 ${
          scanResult.isUnknown 
            ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800' 
            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
        }`}>
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            {scanResult.isUnknown ? '⚠️ Unable to Identify' : '📊 Scan Results'}
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Identification */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                {getTypeEmoji(scanResult.type)} Identification
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Item:</span>
                  <span className="font-medium capitalize text-gray-900 dark:text-white">{scanResult.vegetable}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Type:</span>
                  <span className="font-medium capitalize text-gray-900 dark:text-white">
                    {scanResult.type === "fruit" ? "🍎 Fruit" : "🥬 Vegetable"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Count:</span>
                  <span className="font-bold text-primary dark:text-green-400">
                    {scanResult.count} {scanResult.count === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Confidence:</span>
                  <span className={`font-medium ${
                    scanResult.confidence >= 80 ? "text-green-600 dark:text-green-400" :
                    scanResult.confidence >= 60 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400"
                  }`}>
                    {scanResult.confidence}%
                  </span>
                </div>
              </div>
            </div>

            {/* Weight Estimation */}
            {!scanResult.isUnknown && (
              <div className="space-y-3">
                <h3 className="font-semibold text-lg text-gray-900 dark:text-white">⚖️ Weight Estimation</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Total Weight:</span>
                    <span className="font-bold text-primary dark:text-green-400 text-lg">
                      {scanResult.estimatedWeight} {scanResult.weightUnit}
                    </span>
                  </div>
                  {scanResult.count > 1 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Per Item:</span>
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {scanResult.individualWeight} {scanResult.weightUnit}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Total Volume:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{scanResult.volume} cm³</span>
                  </div>
                </div>
              </div>
            )}

            {/* Dimensions */}
            {!scanResult.isUnknown && (
              <div className="space-y-3">
                <h3 className="font-semibold text-lg text-gray-900 dark:text-white">📏 Average Dimensions</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Length:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{scanResult.dimensions.length} cm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Width:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{scanResult.dimensions.width} cm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Height:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{scanResult.dimensions.height} cm</span>
                  </div>
                </div>
                {scanResult.count > 1 && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    * Dimensions shown are average per item
                  </p>
                )}
              </div>
            )}

            {/* Notes */}
            {scanResult.notes && (
              <div className="space-y-3">
                <h3 className="font-semibold text-lg text-gray-900 dark:text-white">📝 Analysis Notes</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{scanResult.notes}</p>
              </div>
            )}
          </div>

          {/* Disclaimer */}
          {!scanResult.isUnknown ? (
            <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                <strong>Note:</strong> Weight estimation is approximate and based on visual analysis. 
                {scanResult.count > 1 && " Multiple item detection may vary in accuracy."} 
                Actual weight may vary depending on density, ripeness, and variety. 
                For precise measurements, use a physical scale.
              </p>
            </div>
          ) : (
            <div className="mt-6 p-4 bg-orange-100 dark:bg-orange-900/20 border border-orange-300 dark:border-orange-800 rounded-lg">
              <p className="text-sm text-orange-800 dark:text-orange-200">
                <strong>Unable to identify:</strong> Try a clearer photo with better lighting.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">💡 Tips for Better Results</h3>
        <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
          <li>• Use good lighting and avoid shadows</li>
          <li>• Place items on a plain background</li>
          <li>• Include a reference object (coin, ruler) for better scale</li>
          <li>• Ensure items are clearly visible and in focus</li>
          <li>• For multiple items, spread them out so each is visible</li>
          <li>• Take the photo from a consistent distance</li>
          <li>• Works with both fruits and vegetables!</li>
        </ul>
      </div>
    </div>
  );
}
