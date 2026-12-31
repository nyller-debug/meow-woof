# เหมียวโฮ่ง (meow-woof)

เกมสวนหมาแมว 16 bit เล่นออนไลน์ด้วยกันได้ทั้งมือถือและคอม เลือกแมว 8 แบบหรือสุนัข 8 แบบ ตั้งชื่อ แล้วเดินเล่นและคุยกันผ่านป๊อบอัพ

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/nyller-debug/meow-woof)

## เล่นในเครื่องตัวเอง

ต้องมี Node.js 18 ขึ้นไป

```
npm install
npm start
```

แล้วเปิด http://localhost:3000

## ไฟล์

- `index.html` ตัวเกมทั้งหมด (ภาพวาดด้วยโค้ด)
- `server.js` ส่งหน้าเกม และส่งต่อตำแหน่งกับแชทระหว่างผู้เล่น ไม่บันทึกข้อมูลไว้
- `net.js` เชื่อมหน้าเกมกับเซิร์ฟเวอร์
- `render.yaml` ค่าสำหรับติดตั้งบน Render

ใครมีลิงก์ก็เข้าเล่นและแชทได้ และยังไม่มีระบบกรองคำหยาบ
