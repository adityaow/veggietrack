import { query, mutation, action, internalQuery, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internal } from "./_generated/api";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: process.env.CONVEX_OPENAI_BASE_URL,
  apiKey: process.env.CONVEX_OPENAI_API_KEY,
});

// Initialize produce database with common fruits and vegetables and their properties
export const initializeVegetableData = mutation({
  args: {},
  handler: async (ctx) => {
    const produce = [
      // Vegetables
      {
        name: "tomato",
        type: "vegetable",
        averageDensity: 0.95, // g/cm³
        shape: "sphere",
        averageSize: { length: 7, width: 7, height: 7 }, // cm
        aliases: ["cherry tomato", "roma tomato", "beefsteak tomato", "grape tomato"],
      },
      {
        name: "potato",
        type: "vegetable",
        averageDensity: 0.77,
        shape: "irregular",
        averageSize: { length: 8, width: 6, height: 5 },
        aliases: ["russet potato", "red potato", "yukon potato", "sweet potato"],
      },
      {
        name: "onion",
        type: "vegetable",
        averageDensity: 0.85,
        shape: "sphere",
        averageSize: { length: 8, width: 8, height: 8 },
        aliases: ["red onion", "white onion", "yellow onion", "green onion", "scallion"],
      },
      {
        name: "carrot",
        type: "vegetable",
        averageDensity: 0.88,
        shape: "cylinder",
        averageSize: { length: 20, width: 3, height: 3 },
        aliases: ["baby carrot", "purple carrot", "orange carrot"],
      },
      {
        name: "bell pepper",
        type: "vegetable",
        averageDensity: 0.92,
        shape: "irregular",
        averageSize: { length: 10, width: 8, height: 8 },
        aliases: ["red pepper", "green pepper", "yellow pepper", "orange pepper", "sweet pepper"],
      },
      {
        name: "cucumber",
        type: "vegetable",
        averageDensity: 0.96,
        shape: "cylinder",
        averageSize: { length: 25, width: 4, height: 4 },
        aliases: ["english cucumber", "persian cucumber", "pickling cucumber"],
      },
      {
        name: "eggplant",
        type: "vegetable",
        averageDensity: 0.93,
        shape: "irregular",
        averageSize: { length: 20, width: 8, height: 8 },
        aliases: ["aubergine", "japanese eggplant", "chinese eggplant"],
      },
      {
        name: "zucchini",
        type: "vegetable",
        averageDensity: 0.95,
        shape: "cylinder",
        averageSize: { length: 20, width: 5, height: 5 },
        aliases: ["courgette", "yellow squash", "summer squash"],
      },
      {
        name: "broccoli",
        type: "vegetable",
        averageDensity: 0.89,
        shape: "irregular",
        averageSize: { length: 15, width: 12, height: 8 },
        aliases: ["broccolini", "baby broccoli"],
      },
      {
        name: "cauliflower",
        type: "vegetable",
        averageDensity: 0.92,
        shape: "irregular",
        averageSize: { length: 18, width: 15, height: 10 },
        aliases: ["white cauliflower", "purple cauliflower", "orange cauliflower"],
      },
      {
        name: "lettuce",
        type: "vegetable",
        averageDensity: 0.95,
        shape: "irregular",
        averageSize: { length: 20, width: 15, height: 12 },
        aliases: ["romaine lettuce", "iceberg lettuce", "butter lettuce", "arugula", "spinach"],
      },
      {
        name: "cabbage",
        type: "vegetable",
        averageDensity: 0.90,
        shape: "sphere",
        averageSize: { length: 20, width: 20, height: 15 },
        aliases: ["red cabbage", "green cabbage", "napa cabbage", "bok choy"],
      },
      // Fruits
      {
        name: "apple",
        type: "fruit",
        averageDensity: 0.83,
        shape: "sphere",
        averageSize: { length: 8, width: 8, height: 8 },
        aliases: ["red apple", "green apple", "granny smith", "gala apple", "fuji apple"],
      },
      {
        name: "banana",
        type: "fruit",
        averageDensity: 0.94,
        shape: "cylinder",
        averageSize: { length: 18, width: 3, height: 3 },
        aliases: ["yellow banana", "green banana", "plantain"],
      },
      {
        name: "orange",
        type: "fruit",
        averageDensity: 0.87,
        shape: "sphere",
        averageSize: { length: 8, width: 8, height: 8 },
        aliases: ["navel orange", "blood orange", "valencia orange", "mandarin", "tangerine"],
      },
      {
        name: "lemon",
        type: "fruit",
        averageDensity: 0.89,
        shape: "irregular",
        averageSize: { length: 8, width: 6, height: 6 },
        aliases: ["meyer lemon", "eureka lemon", "lime"],
      },
      {
        name: "avocado",
        type: "fruit",
        averageDensity: 0.96,
        shape: "irregular",
        averageSize: { length: 12, width: 8, height: 8 },
        aliases: ["hass avocado", "fuerte avocado"],
      },
      {
        name: "mango",
        type: "fruit",
        averageDensity: 0.84,
        shape: "irregular",
        averageSize: { length: 12, width: 8, height: 6 },
        aliases: ["tommy atkins mango", "kent mango", "keitt mango"],
      },
      {
        name: "pineapple",
        type: "fruit",
        averageDensity: 0.90,
        shape: "cylinder",
        averageSize: { length: 25, width: 12, height: 12 },
        aliases: ["golden pineapple", "sweet pineapple"],
      },
      {
        name: "strawberry",
        type: "fruit",
        averageDensity: 0.92,
        shape: "irregular",
        averageSize: { length: 4, width: 3, height: 3 },
        aliases: ["fresh strawberry", "wild strawberry"],
      },
      {
        name: "grape",
        type: "fruit",
        averageDensity: 0.81,
        shape: "sphere",
        averageSize: { length: 2, width: 2, height: 2 },
        aliases: ["red grape", "green grape", "purple grape", "white grape"],
      },
      {
        name: "peach",
        type: "fruit",
        averageDensity: 0.89,
        shape: "sphere",
        averageSize: { length: 7, width: 7, height: 7 },
        aliases: ["yellow peach", "white peach", "nectarine"],
      },
      {
        name: "pear",
        type: "fruit",
        averageDensity: 0.86,
        shape: "irregular",
        averageSize: { length: 10, width: 7, height: 7 },
        aliases: ["bartlett pear", "anjou pear", "bosc pear"],
      },
      {
        name: "kiwi",
        type: "fruit",
        averageDensity: 0.93,
        shape: "irregular",
        averageSize: { length: 6, width: 5, height: 5 },
        aliases: ["kiwi fruit", "chinese gooseberry"],
      },
    ];

    for (const item of produce) {
      const existing = await ctx.db
        .query("vegetableData")
        .withIndex("by_name", (q) => q.eq("name", item.name))
        .first();
      
      if (!existing) {
        await ctx.db.insert("vegetableData", item);
      }
    }
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    return await ctx.storage.generateUploadUrl();
  },
});

// Helper function to find produce by name or alias
const findVegetableByNameOrAlias = async (ctx: any, itemName: string) => {
  const normalizedName = itemName.toLowerCase().trim();
  
  // First try exact match
  let itemData = await ctx.runQuery(internal.vegetableHelpers.getVegetableByName, {
    name: normalizedName
  });
  
  if (itemData) {
    return itemData;
  }
  
  // Try to find by alias
  const allItems = await ctx.runQuery(internal.vegetableHelpers.getAllVegetables);
  
  for (const item of allItems) {
    if (item.aliases && item.aliases.some((alias: string) => 
      alias.toLowerCase().includes(normalizedName) || normalizedName.includes(alias.toLowerCase())
    )) {
      return item;
    }
  }
  
  return null;
};

export const analyzeVegetableImage = action({
  args: {
    imageId: v.id("_storage"),
    referenceObjectSize: v.optional(v.number()), // Size of reference object in cm
  },
  handler: async (ctx, args): Promise<{
    scanId?: string;
    vegetable: string;
    confidence: number;
    estimatedWeight: number;
    weightUnit: string;
    volume: number;
    dimensions: { length: number; width: number; height: number };
    notes: string;
    isUnknown?: boolean;
    count: number;
    individualWeight: number;
    type: string;
  }> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Get the image URL
    const imageUrl = await ctx.storage.getUrl(args.imageId);
    if (!imageUrl) {
      throw new Error("Image not found");
    }

    try {
      // Use OpenAI Vision API to analyze the image
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze this image carefully and identify the fruit or vegetable. Look for these common items:

FRUITS TO IDENTIFY:
- Apple (red, green, granny smith, gala, fuji)
- Banana (yellow, green, plantain)
- Orange (navel, blood, valencia, mandarin, tangerine)
- Lemon (meyer, eureka, lime)
- Avocado (hass, fuerte)
- Mango (tommy atkins, kent, keitt)
- Pineapple (golden, sweet)
- Strawberry (fresh, wild)
- Grape (red, green, purple, white)
- Peach (yellow, white, nectarine)
- Pear (bartlett, anjou, bosc)
- Kiwi (kiwi fruit, chinese gooseberry)

VEGETABLES TO IDENTIFY:
- Tomato (cherry, roma, beefsteak, grape tomatoes)
- Potato (russet, red, yukon, sweet potato)
- Onion (red, white, yellow, green onion, scallion)
- Carrot (baby, purple, orange carrots)
- Bell Pepper (red, green, yellow, orange, sweet pepper)
- Cucumber (english, persian, pickling cucumber)
- Eggplant (aubergine, japanese, chinese eggplant)
- Zucchini (courgette, yellow squash, summer squash)
- Broccoli (broccolini, baby broccoli)
- Cauliflower (white, purple, orange cauliflower)
- Lettuce (romaine, iceberg, butter lettuce, arugula, spinach)
- Cabbage (red, green, napa cabbage, bok choy)

IMPORTANT: Count how many items of the SAME TYPE are visible in the image. If there are multiple items of the same kind, count them all.

Please provide:
1. The most specific fruit or vegetable type you can identify
2. The COUNT of how many items of this type are visible
3. Confidence level (0-100) - be honest about uncertainty
4. Average estimated dimensions in centimeters for ONE item (length, width, height)
5. Bounding box coordinates as percentages for the main item cluster (x, y, width, height where 0-100)
6. Any visible reference objects for scale

If you see multiple DIFFERENT types of items, focus on the most prominent/clear one and mention the others in notes.

If you cannot confidently identify the item or if it's not in the list above, set the item name to "unknown" and explain what you see in the notes.

IMPORTANT: Respond with ONLY valid JSON, no markdown formatting or code blocks:
{
  "vegetable": "item_name_or_unknown",
  "count": 3,
  "confidence": 85,
  "dimensions": {"length": 8, "width": 6, "height": 5},
  "boundingBox": {"x": 25, "y": 30, "width": 50, "height": 40},
  "hasReferenceObject": false,
  "notes": "detailed description including count and any other items visible"
}`,
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl,
                },
              },
            ],
          },
        ],
        max_tokens: 500,
      });

      const analysisText = response.choices[0].message.content;
      if (!analysisText) {
        throw new Error("No analysis received");
      }

      // Parse the JSON response, handling markdown code blocks
      let jsonText = analysisText.trim();
      
      // Remove markdown code blocks if present
      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      const analysis = JSON.parse(jsonText);
      
      // Ensure count is at least 1
      const count = Math.max(1, analysis.count || 1);
      
      // Handle unknown items
      if (analysis.vegetable === "unknown" || analysis.confidence < 30) {
        return {
          vegetable: "Unknown",
          confidence: analysis.confidence || 0,
          estimatedWeight: 0,
          weightUnit: "grams",
          volume: 0,
          dimensions: analysis.dimensions || { length: 0, width: 0, height: 0 },
          notes: analysis.notes || "Unable to identify this item with confidence. Please try a clearer image or ensure the item is well-lit and clearly visible.",
          isUnknown: true,
          count,
          individualWeight: 0,
          type: "unknown",
        };
      }
      
      // Get item data from database (try name and aliases)
      const itemData: any = await findVegetableByNameOrAlias(ctx, analysis.vegetable);

      if (!itemData) {
        return {
          vegetable: analysis.vegetable,
          confidence: analysis.confidence,
          estimatedWeight: 0,
          weightUnit: "grams",
          volume: 0,
          dimensions: analysis.dimensions,
          notes: `Identified as "${analysis.vegetable}" but this item is not in our database. ${analysis.notes}`,
          isUnknown: true,
          count,
          individualWeight: 0,
          type: "unknown",
        };
      }

      // Calculate volume based on shape and dimensions (for ONE item)
      let volume = 0;
      const dims = analysis.dimensions;
      
      switch (itemData.shape) {
        case "sphere":
          // Volume = (4/3) * π * r³, using average of dimensions as diameter
          const radius = (dims.length + dims.width + dims.height) / 6;
          volume = (4/3) * Math.PI * Math.pow(radius, 3);
          break;
        case "cylinder":
          // Volume = π * r² * h, length is height, width/height average is diameter
          const cylinderRadius = (dims.width + dims.height) / 4;
          volume = Math.PI * Math.pow(cylinderRadius, 2) * dims.length;
          break;
        case "irregular":
          // Approximate as ellipsoid: Volume = (4/3) * π * a * b * c
          volume = (4/3) * Math.PI * (dims.length/2) * (dims.width/2) * (dims.height/2);
          break;
      }

      // Calculate weight for ONE item: Weight = Volume * Density
      const individualWeight: number = volume * itemData.averageDensity;
      
      // Calculate total weight for all items
      const totalWeight: number = individualWeight * count;

      // Save the scan result
      const scanId: string = await ctx.runMutation(internal.vegetableHelpers.saveScanResult, {
        userId,
        imageId: args.imageId,
        vegetableName: itemData.name, // Use the canonical name from database
        confidence: analysis.confidence / 100,
        estimatedWeight: Math.round(totalWeight * 10) / 10, // Round to 1 decimal
        weightUnit: "grams",
        boundingBox: {
          x: analysis.boundingBox.x,
          y: analysis.boundingBox.y,
          width: analysis.boundingBox.width,
          height: analysis.boundingBox.height,
        },
        analysisData: {
          density: itemData.averageDensity,
          volume: Math.round(volume * count * 100) / 100, // Total volume
          dimensions: dims,
        },
        count,
        individualWeight: Math.round(individualWeight * 10) / 10,
      });

      return {
        scanId,
        vegetable: itemData.name,
        confidence: analysis.confidence,
        estimatedWeight: Math.round(totalWeight * 10) / 10,
        weightUnit: "grams",
        volume: Math.round(volume * count * 100) / 100,
        dimensions: dims,
        notes: analysis.notes,
        count,
        individualWeight: Math.round(individualWeight * 10) / 10,
        type: itemData.type || "unknown",
      };

    } catch (error) {
      console.error("Analysis error:", error);
      throw new Error(`Failed to analyze image: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
});

export const getUserScans = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const scans = await ctx.db
      .query("scans")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(20);

    return Promise.all(
      scans.map(async (scan) => ({
        ...scan,
        imageUrl: await ctx.storage.getUrl(scan.imageId),
      }))
    );
  },
});

export const getScanById = query({
  args: { scanId: v.id("scans") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const scan = await ctx.db.get(args.scanId);
    if (!scan || scan.userId !== userId) {
      return null;
    }

    return {
      ...scan,
      imageUrl: await ctx.storage.getUrl(scan.imageId),
    };
  },
});
