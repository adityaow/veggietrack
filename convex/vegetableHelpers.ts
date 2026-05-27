import { internalQuery, internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const getVegetableByName = internalQuery({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("vegetableData")
      .withIndex("by_name", (q) => q.eq("name", args.name))
      .first();
  },
});

export const getAllVegetables = internalQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("vegetableData").collect();
  },
});

export const saveScanResult = internalMutation({
  args: {
    userId: v.id("users"),
    imageId: v.id("_storage"),
    vegetableName: v.string(),
    confidence: v.number(),
    estimatedWeight: v.number(),
    weightUnit: v.string(),
    boundingBox: v.object({
      x: v.number(),
      y: v.number(),
      width: v.number(),
      height: v.number(),
    }),
    analysisData: v.object({
      density: v.number(),
      volume: v.number(),
      dimensions: v.object({
        length: v.number(),
        width: v.number(),
        height: v.number(),
      }),
    }),
    count: v.optional(v.number()),
    individualWeight: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("scans", args);
  },
});
