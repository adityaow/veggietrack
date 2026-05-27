import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";

export function ScanHistory() {
  const scans = useQuery(api.vegetables.getUserScans);

  if (scans === undefined) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary dark:border-green-400"></div>
      </div>
    );
  }

  if (scans.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center">
        <div className="text-6xl mb-4">📱</div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No scans yet</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Start scanning fruits and vegetables to see your history here
        </p>
      </div>
    );
  }

  const getTypeEmoji = (scan: any) => {
    // Try to determine type from vegetable data or use default
    const fruitNames = ['apple', 'banana', 'orange', 'lemon', 'avocado', 'mango', 'pineapple', 'strawberry', 'grape', 'peach', 'pear', 'kiwi'];
    const isFruit = fruitNames.some(fruit => scan.vegetableName.toLowerCase().includes(fruit));
    return isFruit ? "🍎" : "🥬";
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-primary dark:text-green-400">📋 Scan History</h2>
      
      <div className="grid gap-4">
        {scans.map((scan) => (
          <div key={scan._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex gap-4">
              {/* Image */}
              {scan.imageUrl && (
                <div className="flex-shrink-0">
                  <img
                    src={scan.imageUrl}
                    alt={scan.vegetableName}
                    className="w-20 h-20 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
                  />
                </div>
              )}
              
              {/* Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-lg capitalize text-gray-900 dark:text-white flex items-center gap-2">
                      {getTypeEmoji(scan)} {scan.vegetableName}
                      {scan.count && scan.count > 1 && (
                        <span className="ml-2 text-sm font-normal text-primary dark:text-green-400 bg-primary/10 dark:bg-green-400/10 px-2 py-1 rounded-full">
                          {scan.count} items
                        </span>
                      )}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(scan._creationTime).toLocaleDateString()} at{" "}
                      {new Date(scan._creationTime).toLocaleTimeString()}
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-bold text-primary dark:text-green-400 text-lg">
                      {scan.estimatedWeight} {scan.weightUnit}
                    </div>
                    {scan.count && scan.count > 1 && scan.individualWeight && (
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {scan.individualWeight}g each
                      </div>
                    )}
                    <div className={`text-sm ${
                      scan.confidence >= 0.8 ? "text-green-600 dark:text-green-400" :
                      scan.confidence >= 0.6 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400"
                    }`}>
                      {Math.round(scan.confidence * 100)}% confidence
                    </div>
                  </div>
                </div>
                
                {/* Additional Details */}
                <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Volume:</span>
                    <div className="font-medium text-gray-900 dark:text-white">{scan.analysisData.volume} cm³</div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Length:</span>
                    <div className="font-medium text-gray-900 dark:text-white">{scan.analysisData.dimensions.length} cm</div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Width:</span>
                    <div className="font-medium text-gray-900 dark:text-white">{scan.analysisData.dimensions.width} cm</div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Height:</span>
                    <div className="font-medium text-gray-900 dark:text-white">{scan.analysisData.dimensions.height} cm</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {scans.length >= 20 && (
        <div className="text-center py-4">
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Showing your 20 most recent scans
          </p>
        </div>
      )}
    </div>
  );
}
