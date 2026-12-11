import type { Metadata } from 'next';
import PageShell from '@/components/PageShell';

export const metadata: Metadata = { title: 'Postal codes & delivery charges — Fresh House' };

// shortcut: fixed list from the handover; checkout still charges its own flat fee. Move to the admin
// panel and have checkout read it once the client confirms charges per area.
const AREAS: [string, string, number][] = [
  ['Airport', '75200', 349],
  ['Baldia Town', '75760', 999],
  ['Board Of Secondary Education', '75990', 199],
  ['Cantt.', '75530', 149],
  ['Civic Centre', '75250', 149],
  ['Clifton', '75600', 129],
  ['DHA - Defence Housing Society', '75500', 129],
  ['Drigh Colony | Natha Khan', '75230', 349],
  ['Federal B & C Area', '75950', 199],
  ['Garden | Lesbela | Nishter Road', '74550', 149],
  ['Governor House', '75580', 169],
  ['Gulistan-e-Jauhar', '75320', 199],
];

export default function PostalCodesPage() {
  return (
    <PageShell crumb="Postal Codes">
      <h1 className="sr-only">Delivery charges by area</h1>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm sm:text-base">
          <thead>
            <tr className="border-b border-gold">
              <th scope="col" className="px-3 sm:px-5 py-3 text-xl sm:text-3xl font-bold text-forest">
                Location
              </th>
              <th scope="col" className="px-3 sm:px-5 py-3 w-[22%] bg-forest text-gold font-bold">
                Postal Code
              </th>
              <th scope="col" className="px-3 sm:px-5 py-3 w-[24%] bg-forest text-gold font-bold border-l border-gold/60">
                Delivery Charges
              </th>
            </tr>
          </thead>
          <tbody className="text-charcoal">
            {AREAS.map(([area, code, fee]) => (
              <tr key={area} className="border-b border-gold/60 even:bg-[#f0e9d8]">
                <th scope="row" className="px-3 sm:px-5 py-3 font-normal">
                  {area}
                </th>
                <td className="px-3 sm:px-5 py-3 border-l border-forest/60 tabular-nums">{code}</td>
                <td className="px-3 sm:px-5 py-3 border-l border-forest/60 tabular-nums whitespace-nowrap">Rs. {fee}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 mb-6 text-sm text-slate-500">The delivery charge for your order is confirmed at checkout.</p>
    </PageShell>
  );
}
