const prisma = require('../src/config/prisma').default;
const { AgentService } = require('../src/services/agent/agent.service');

(async () => {
  const packages = [
    { name: 'THE AURA', price: 10000, duration: '1 hour', images: 5, outfits: 1, photobook: false, mount: false, balloonBackdrop: false, wig: false },
    { name: 'THE BLOOM', price: 15000, duration: '1.5 hours', images: 10, outfits: 2, photobook: false, mount: false, balloonBackdrop: false, wig: false },
    { name: 'THE MUSE', price: 25000, duration: '2 hours', images: 15, outfits: 3, photobook: false, mount: false, balloonBackdrop: false, wig: false },
    { name: 'THE ICON', price: 35000, duration: '2.5 hours', images: 20, outfits: 4, photobook: false, mount: true, balloonBackdrop: false, wig: false },
    { name: 'THE LEGEND', price: 45000, duration: '2.5 hours', images: 25, outfits: 4, photobook: true, mount: false, balloonBackdrop: false, wig: false },
    { name: 'THE QUEEN', price: 55000, duration: '3 hours', images: 30, outfits: 4, photobook: false, mount: true, balloonBackdrop: true, wig: true },
    { name: 'THE EMPRESS', price: 70000, duration: '3.5 hours', images: 35, outfits: 4, photobook: true, mount: true, balloonBackdrop: true, wig: true },
    { name: 'THE GODDESS', price: 120000, duration: '5 hours', images: 30, outfits: 5, photobook: true, mount: true, balloonBackdrop: true, wig: true },
  ].map((pkg) => ({
    ...pkg,
    deposit: 2000,
    makeup: true,
    styling: true,
    photobookSize: pkg.photobook ? '8x8"' : null,
    notes: null,
  }));

  prisma.package.findMany = async () => packages;
  prisma.package.findFirst = async () => ({ name: 'THE BLOOM', deposit: 2000 });
  prisma.studioInfo.findFirst = async () => ({
    location: '4th Avenue Parklands, Diamond Plaza Annex, 2nd Floor, Nairobi',
  });
  prisma.booking.findFirst = async () => null;

  const agent = new AgentService();
  const processReply = await agent.getBookingProcessReply();
  const catalog = await agent.getPackageCatalogReply(true, 'show me the packages here');
  const icon = await agent.getPackageCatalogReply(true, 'What does THE ICON include?');
  const empress = await agent.getPackageCatalogReply(true, 'What does THE EMPRESS include?');

  console.log('---PROCESS---');
  console.log(JSON.stringify(processReply));
  console.log('---CATALOG---');
  console.log(JSON.stringify(catalog));
  console.log('---ICON---');
  console.log(JSON.stringify(icon));
  console.log('---EMPRESS---');
  console.log(JSON.stringify(empress));
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
