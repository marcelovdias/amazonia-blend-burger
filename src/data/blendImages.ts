import photoBatch0 from '../assets/blends/smash-onion-new.webp';
import photoBatch1 from '../assets/blends/madero-new.webp';
import photoBatch2 from '../assets/blends/vinil-new.webp';
import photoBatch3 from '../assets/blends/tradi-new.webp';
import photoBatch4 from '../assets/blends/st-louis-new.webp';
import photoBatch5 from '../assets/blends/shoulder-new.webp';
import photoBatch6 from '../assets/blends/cupim-new.webp';
import photoBatch7 from '../assets/blends/vazio-new.webp';
import photoBatch8 from '../assets/blends/file-bacon-new.webp';
import photoBatch9 from '../assets/blends/whopper-new.webp';
import photoBatch10 from '../assets/blends/big-mac-new.webp';
import photoBatch11 from '../assets/blends/culver-new.webp';
import photoBatch12 from '../assets/blends/bleecker-new.webp';
import photoBatch13 from '../assets/blends/au-cheval-new.webp';
import photoBatch14 from '../assets/blends/peter-luger-new.webp';
import type { SuggestedBlend } from '../../types';
import { BLEND_PHOTO_META, resolveBlendPhotoKey, type BlendPhotoKey } from './blendImageResolver';
import smashOklahoma from '../assets/blends/smash-oklahoma.jpg';
import smashClassic from '../assets/blends/smash-classic.jpg';
import smashDouble from '../assets/blends/smash-double.jpg';
import smashBacon from '../assets/blends/smash-bacon.jpg';
import smashJalapeno from '../assets/blends/smash-jalapeno.jpg';
import smashTrufado from '../assets/blends/smash-trufado.jpg';
import smashEgg from '../assets/blends/smash-egg.jpg';
import classicSp from '../assets/blends/classic-sp.jpg';
import dianteiroChapa from '../assets/blends/dianteiro-chapa.jpg';
import tallBombom from '../assets/blends/tall-bombom.jpg';
import flameGrill from '../assets/blends/flame-grill.jpg';
import wagyuPrime from '../assets/blends/wagyu-prime.jpg';
import dryAged from '../assets/blends/dry-aged.jpg';
import xSaladaFresco from '../assets/blends/x-salada-fresco.jpg';
import smashPicles from '../assets/blends/smash-picles.jpg';
import brisketCebola from '../assets/blends/brisket-cebola.jpg';
import maminhaGrelhada from '../assets/blends/maminha-grelhada.jpg';
import smashCheddar from '../assets/blends/smash-cheddar.jpg';
import xBaconChapa from '../assets/blends/x-bacon-chapa.jpg';
import smashAlho from '../assets/blends/smash-alho.jpg';

import newPhoto0 from '../assets/blends/salada-gergelim.jpg';
import newPhoto1 from '../assets/blends/churrasco-rustico.jpg';
import newPhoto2 from '../assets/blends/duplo-cheddar.jpg';
import newPhoto3 from '../assets/blends/queijo-ovo.jpg';
import newPhoto4 from '../assets/blends/cogumelos-creme.jpg';
import newPhoto5 from '../assets/blends/pimenta-fresca.jpg';
import newPhoto6 from '../assets/blends/cebola-crocante.jpg';
import newPhoto7 from '../assets/blends/cebola-queijo.jpg';
import newPhoto8 from '../assets/blends/bacon-salada.jpg';
import newPhoto9 from '../assets/blends/queijo-classico.jpg';

import catalogPhoto0 from '../assets/blends/grelhado-salada.jpg';
import catalogPhoto1 from '../assets/blends/queijo-picles.jpg';
import catalogPhoto2 from '../assets/blends/queijo-cebola-brioche.jpg';
import catalogPhoto3 from '../assets/blends/grelhado-artesanal.jpg';
import catalogPhoto4 from '../assets/blends/smash-picles-brioche.jpg';
import catalogPhoto5 from '../assets/blends/smash-duplo-picles.jpg';
import catalogPhoto6 from '../assets/blends/grelhado-pao-rustico.jpg';
import catalogPhoto7 from '../assets/blends/steakhouse-brioche.jpg';
import catalogPhoto8 from '../assets/blends/angus-gergelim.jpg';
import catalogPhoto9 from '../assets/blends/caseiro-salada.jpg';

const BLEND_PHOTO_SOURCES: Record<BlendPhotoKey, string> = {
  'smash-onion-new': photoBatch0,
  'madero-new': photoBatch1,
  'vinil-new': photoBatch2,
  'tradi-new': photoBatch3,
  'st-louis-new': photoBatch4,
  'shoulder-new': photoBatch5,
  'cupim-new': photoBatch6,
  'vazio-new': photoBatch7,
  'file-bacon-new': photoBatch8,
  'whopper-new': photoBatch9,
  'big-mac-new': photoBatch10,
  'culver-new': photoBatch11,
  'bleecker-new': photoBatch12,
  'au-cheval-new': photoBatch13,
  'peter-luger-new': photoBatch14,

  'smash-oklahoma': smashOklahoma,
  'smash-classic': smashClassic,
  'smash-double': smashDouble,
  'smash-bacon': smashBacon,
  'smash-jalapeno': smashJalapeno,
  'smash-trufado': smashTrufado,
  'smash-egg': smashEgg,
  'classic-sp': classicSp,
  'dianteiro-chapa': dianteiroChapa,
  'tall-bombom': tallBombom,
  'flame-grill': flameGrill,
  'wagyu-prime': wagyuPrime,
  'dry-aged': dryAged,
  'x-salada-fresco': xSaladaFresco,
  'smash-picles': smashPicles,
  'brisket-cebola': brisketCebola,
  'maminha-grelhada': maminhaGrelhada,
  'smash-cheddar': smashCheddar,
  'x-bacon-chapa': xBaconChapa,
  'smash-alho': smashAlho,
  'salada-gergelim': newPhoto0,
  'churrasco-rustico': newPhoto1,
  'duplo-cheddar': newPhoto2,
  'queijo-ovo': newPhoto3,
  'cogumelos-creme': newPhoto4,
  'pimenta-fresca': newPhoto5,
  'cebola-crocante': newPhoto6,
  'cebola-queijo': newPhoto7,
  'bacon-salada': newPhoto8,
  'queijo-classico': newPhoto9,
  'grelhado-salada': catalogPhoto0,
  'queijo-picles': catalogPhoto1,
  'queijo-cebola-brioche': catalogPhoto2,
  'grelhado-artesanal': catalogPhoto3,
  'smash-picles-brioche': catalogPhoto4,
  'smash-duplo-picles': catalogPhoto5,
  'grelhado-pao-rustico': catalogPhoto6,
  'steakhouse-brioche': catalogPhoto7,
  'angus-gergelim': catalogPhoto8,
  'caseiro-salada': catalogPhoto9,
};

export function getBlendImage(blend: SuggestedBlend): {
  key: BlendPhotoKey;
  src: string;
  alt: string;
} {
  const key = resolveBlendPhotoKey(blend);
  return {
    key,
    src: BLEND_PHOTO_SOURCES[key],
    alt: BLEND_PHOTO_META[key].alt,
  };
}
