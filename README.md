# ADR Timeline Builder Clone Prototype

เว็บต้นแบบแบบ static สำหรับ deploy บน GitHub Pages ได้ทันที

## ฟีเจอร์
- กรอกข้อมูลผู้ป่วย
- เพิ่ม/ลบประวัติการใช้ยา
- เพิ่ม/ลบเหตุการณ์ ADR
- แบบประเมิน Naranjo Algorithm
- Pharmacist note
- บันทึกงานเป็น JSON
- เปิดไฟล์ JSON เดิมกลับมาแก้ไขได้
- สร้าง Timeline preview
- ดาวน์โหลด PDF

## วิธีใช้
1. เปิด `index.html`
2. กรอกข้อมูล
3. กด `เซฟงาน` เพื่อดาวน์โหลด JSON
4. กด `เปิดไฟล์เดิม` เพื่อโหลดกลับ
5. กด `ดาวน์โหลด PDF`

## Deploy GitHub Pages
- push ทั้งโฟลเดอร์ขึ้น GitHub repo
- ตั้ง Pages ให้ publish จาก branch หลัก / root

## หมายเหตุ
- เวอร์ชันนี้เป็น clone prototype จากพฤติกรรมหน้าเว็บสาธารณะ
- ยังไม่ใช่ source code ต้นฉบับของเว็บไซต์เดิม
- สามารถต่อยอดให้มี localStorage, auto-save, backend, auth, A4 print optimization เพิ่มได้
