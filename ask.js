import fetch from "node-fetch";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { message } = req.body;
  if (!message) return res.status(400).json({ error: "No message" });

  const greetings = ["hi","hello","اهلا","مرحبا","السلام عليكم"];
  if (greetings.includes(message.toLowerCase())) {
    return res.json({ reply: "أهلاً! كيف يمكنني مساعدتك؟" });
  }

  try {
    const sheetRes = await fetch("https://api.sheety.co/e5f42c6a1510007d10970f8672a067dd/داتا تجربة/medicinesPrices");
    const sheetData = await sheetRes.json();
    const rows = sheetData.medicinesPrices || [];

    const product = rows.find(r => r.medicine.toLowerCase() === message.toLowerCase());
    if(product){
      const stock = parseInt(product.stock || 0);
      if(stock>0){
        return res.json({
          reply: `✔ المنتج متوفر\n\n📌 الاسم: ${product.medicine}\n💰 السعر: ${product.price}$\n📦 المتوفر: ${stock}`
        });
      } else return res.json({ reply: `❌ المنتج ${product.medicine} غير متوفر حالياً.` });
    }

    return res.json({ reply: "❌ المنتج غير موجود في قاعدة البيانات." });
  } catch(err){
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
}
