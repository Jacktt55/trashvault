import { createPublicClient, http, keccak256, encodeAbiParameters, parseAbiParameters, toHex } from 'viem';
const client = createPublicClient({ transport: http('https://bsc-rpc.publicnode.com') });
const LOT='0x6f38134061Bf77d9c504dA6e627C8B5389e97561';
const pool = 141206350859968272841n; // round18 prizePool wei
for (let s=0;s<24;s++){
  const base = BigInt(keccak256(encodeAbiParameters(parseAbiParameters('uint256, uint256'),[18n,BigInt(s)])));
  for (let off=0;off<24;off++){
    const v = await client.getStorageAt({address:LOT, slot: toHex(base+BigInt(off),{size:32})});
    if (BigInt(v)===pool) console.log('prizePool at mapping slot',s,'offset',off);
  }
}
console.log('scan done');
