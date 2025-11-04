const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createSimpleBASTB() {
  try {
    // Get existing order
    const order = await prisma.order.findFirst({
      include: {
        pihakKetiga: true
      }
    });

    if (!order) {
      console.log('No order found');
      return;
    }

    console.log('Found order:', order.nomorOrder);

    // Create BASTB with basic fields first
    const bastb = await prisma.bastb.create({
      data: {
        nomorBastb: '027/44/BASTB/BAKUDA/2025',
        tanggal: new Date('2025-05-22'),
        orderId: order.id,
        pihak1Id: order.pihakKetigaId,
        rincianBarang: JSON.stringify([
          {
            no: 1,
            namaBarangJasa: 'Drum IR 2520 (c)',
            volume: '1',
            hargaSatuan: 388500,
            jumlah: 388500,
            keterangan: 'Test item'
          }
        ])
      }
    });

    console.log('Created simple BASTB:', bastb.nomorBastb, 'with ID:', bastb.id);
    console.log('Access it at: http://localhost:3000/bastb/view/' + bastb.id);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSimpleBASTB();