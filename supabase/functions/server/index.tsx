import { Hono } from "npm:hono";import
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: true,
  }),
);

// Global error handler
app.onError((err, c) => {
  console.error("Server error:", err);
  return c.json({ success: false, error: err.message || String(err) }, 500);
});

// Health check endpoint
app.get("/make-server-a9dec19d/health", (c) => {
  return c.json({ status: "ok" });
});

// Get all raw materials
app.get("/make-server-a9dec19d/raw-materials", async (c) => {
  try {
    const materials = await kv.getByPrefix("raw-material:");
    return c.json({ success: true, data: materials });
  } catch (error) {
    console.log("Error fetching raw materials:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Add raw material
app.post("/make-server-a9dec19d/raw-materials", async (c) => {
  try {
    const body = await c.req.json();
    const { id, name, stock, unit, imageUrl } = body;
    
    if (!id || !name || stock === undefined || !unit) {
      return c.json({ success: false, error: "Missing required fields" }, 400);
    }

    await kv.set(`raw-material:${id}`, { id, name, stock, unit, imageUrl });
    return c.json({ success: true });
  } catch (error) {
    console.log("Error adding raw material:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Update raw material stock
app.put("/make-server-a9dec19d/raw-materials/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { stock } = body;

    if (stock === undefined) {
      return c.json({ success: false, error: "Missing stock value" }, 400);
    }

    const material = await kv.get(`raw-material:${id}`);
    if (!material) {
      return c.json({ success: false, error: "Material not found" }, 404);
    }

    await kv.set(`raw-material:${id}`, { ...material, stock });
    return c.json({ success: true });
  } catch (error) {
    console.log("Error updating raw material:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Update raw material full (including name, image, unit)
app.put("/make-server-a9dec19d/raw-materials/:id/full", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { name, stock, unit, imageUrl } = body;

    if (!name || stock === undefined || !unit) {
      return c.json({ success: false, error: "Missing required fields" }, 400);
    }

    const material = await kv.get(`raw-material:${id}`);
    if (!material) {
      return c.json({ success: false, error: "Material not found" }, 404);
    }

    await kv.set(`raw-material:${id}`, { id, name, stock, unit, imageUrl });
    return c.json({ success: true });
  } catch (error) {
    console.log("Error updating raw material:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Get all finished products
app.get("/make-server-a9dec19d/finished-products", async (c) => {
  try {
    const products = await kv.getByPrefix("finished-product:");
    return c.json({ success: true, data: products });
  } catch (error) {
    console.log("Error fetching finished products:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Add finished product
app.post("/make-server-a9dec19d/finished-products", async (c) => {
  try {
    const body = await c.req.json();
    const { id, name, stock, billOfMaterials, imageUrl } = body;
    
    if (!id || !name || stock === undefined || !billOfMaterials) {
      return c.json({ success: false, error: "Missing required fields" }, 400);
    }

    await kv.set(`finished-product:${id}`, { id, name, stock, billOfMaterials, imageUrl });
    return c.json({ success: true });
  } catch (error) {
    console.log("Error adding finished product:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Update finished product stock
app.put("/make-server-a9dec19d/finished-products/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { stock } = body;

    if (stock === undefined) {
      return c.json({ success: false, error: "Missing stock value" }, 400);
    }

    const product = await kv.get(`finished-product:${id}`);
    if (!product) {
      return c.json({ success: false, error: "Product not found" }, 404);
    }

    await kv.set(`finished-product:${id}`, { ...product, stock });
    return c.json({ success: true });
  } catch (error) {
    console.log("Error updating finished product:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Update finished product full (including name, image, BOM)
app.put("/make-server-a9dec19d/finished-products/:id/full", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { name, stock, billOfMaterials, imageUrl } = body;

    if (!name || stock === undefined || !billOfMaterials) {
      return c.json({ success: false, error: "Missing required fields" }, 400);
    }

    const product = await kv.get(`finished-product:${id}`);
    if (!product) {
      return c.json({ success: false, error: "Product not found" }, 404);
    }

    await kv.set(`finished-product:${id}`, { id, name, stock, billOfMaterials, imageUrl });
    return c.json({ success: true });
  } catch (error) {
    console.log("Error updating finished product:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Get all activity logs
app.get("/make-server-a9dec19d/activity-logs", async (c) => {
  try {
    const logs = await kv.getByPrefix("activity-log:");
    // Sort by timestamp descending
    const sortedLogs = logs.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    return c.json({ success: true, data: sortedLogs });
  } catch (error) {
    console.log("Error fetching activity logs:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Add activity log
app.post("/make-server-a9dec19d/activity-logs", async (c) => {
  try {
    const body = await c.req.json();
    const { id, timestamp, action, quantity, productName, materialName, affectedMaterials } = body;
    
    if (!id || !timestamp || !action || quantity === undefined) {
      return c.json({ success: false, error: "Missing required fields" }, 400);
    }

    await kv.set(`activity-log:${id}`, {
      id,
      timestamp,
      action,
      quantity,
      productName,
      materialName,
      affectedMaterials,
    });
    return c.json({ success: true });
  } catch (error) {
    console.log("Error adding activity log:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Batch update materials (for when using finished products)
app.post("/make-server-a9dec19d/batch-update-materials", async (c) => {
  try {
    const body = await c.req.json();
    const { updates } = body;

    if (!updates || !Array.isArray(updates)) {
      return c.json({ success: false, error: "Invalid updates data" }, 400);
    }

    for (const update of updates) {
      const { id, stock } = update;
      const material = await kv.get(`raw-material:${id}`);
      if (material) {
        await kv.set(`raw-material:${id}`, { ...material, stock });
      }
    }

    return c.json({ success: true });
  } catch (error) {
    console.log("Error in batch update:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Send password reset code
app.post("/make-server-a9dec19d/send-reset-code", async (c) => {
  try {
    const body = await c.req.json();
    const { email } = body;

    if (!email) {
      return c.json({ success: false, error: "Email is required" }, 400);
    }

    // Check if email is the valid admin email
    if (email !== 'mnemosyne@gmail.com') {
      return c.json({ success: false, error: "Email not found in system" }, 404);
    }

    // Generate a 6-digit reset code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Store the reset code in KV store with expiration
    await kv.set(`reset-code:${email}`, {
      code: resetCode,
      timestamp: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutes
    });

    // Get Resend API key from environment
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    
    if (!resendApiKey) {
      console.error('RESEND_API_KEY environment variable is not set');
      return c.json({ 
        success: false, 
        error: "Email service not configured. Please contact administrator." 
      }, 500);
    }

    // Send email using Resend API
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: 'Mnemosyne <onboarding@resend.dev>',
        to: [email],
        subject: 'Password Reset Code - Mnemosyne Inventory System',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
            <div style="background: linear-gradient(135deg, #0a2647 0%, #144272 100%); padding: 40px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: #d4af37; margin: 0; font-size: 32px;">MNEMOSYNE</h1>
              <p style="color: #d4af37; margin: 5px 0 0 0; font-size: 14px; letter-spacing: 2px;">PHOTO MEMORY JEWELS</p>
            </div>
            <div style="background: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <h2 style="color: #0a2647; margin-top: 0;">Password Reset Request</h2>
              <p style="color: #333; font-size: 16px; line-height: 1.6;">
                We received a request to reset your password. Use the code below to complete the process:
              </p>
              <div style="background: linear-gradient(135deg, #0a2647 0%, #144272 100%); color: #d4af37; font-size: 32px; font-weight: bold; padding: 20px; text-align: center; border-radius: 8px; letter-spacing: 8px; margin: 30px 0;">
                ${resetCode}
              </div>
              <p style="color: #666; font-size: 14px; line-height: 1.6;">
                This code will expire in <strong>15 minutes</strong>.
              </p>
              <p style="color: #666; font-size: 14px; line-height: 1.6;">
                If you didn't request this, please ignore this email.
              </p>
              <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
              <p style="color: #999; font-size: 12px; text-align: center; margin: 0;">
                © ${new Date().getFullYear()} Mnemosyne Photo Memory Jewels. All rights reserved.
              </p>
            </div>
          </div>
        `,
      }),
    });

    if (!emailResponse.ok) {
      const errorData = await emailResponse.json();
      console.error('Resend API error:', errorData);
      return c.json({ 
        success: false, 
        error: "Failed to send email. Please try again later." 
      }, 500);
    }

    console.log(`Password reset code sent to ${email}: ${resetCode}`);
    return c.json({ success: true, message: "Reset code sent successfully" });

  } catch (error) {
    console.error("Error in send-reset-code endpoint:", error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

@hono/node-server;