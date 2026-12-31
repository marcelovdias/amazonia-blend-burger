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
import standardBrioche from '../assets/blends/standard-brioche-pesquisa.webp';
import montagem1 from '../assets/blends/montagem-01.webp';
import montagem2 from '../assets/blends/montagem-02.webp';
import montagem3 from '../assets/blends/montagem-03.webp';
import montagem4 from '../assets/blends/montagem-04.webp';
import montagem5 from '../assets/blends/montagem-05.webp';
import montagem6 from '../assets/blends/montagem-06.webp';
import montagem7 from '../assets/blends/montagem-07.webp';
import montagem8 from '../assets/blends/montagem-08.webp';
import montagem9 from '../assets/blends/montagem-09.webp';
import montagem10 from '../assets/blends/montagem-10.webp';
import montagem11 from '../assets/blends/montagem-11.webp';
import montagem12 from '../assets/blends/montagem-12.webp';
import montagem13 from '../assets/blends/montagem-13.webp';
import montagem14 from '../assets/blends/montagem-14.webp';
import { BLEND_PHOTO_META, resolveBlendPhotoKey, type BlendPhotoKey } from './blendImageResolver';
import smashOklahoma from '../assets/blends/smash-oklahoma.webp';
import smashClassic from '../assets/blends/smash-classic.webp';
import smashDouble from '../assets/blends/smash-double.webp';
import smashBacon from '../assets/blends/smash-bacon.webp';
import smashJalapeno from '../assets/blends/smash-jalapeno.webp';
import smashTrufado from '../assets/blends/smash-trufado.webp';
import smashEgg from '../assets/blends/smash-egg.webp';
import classicSp from '../assets/blends/classic-sp.webp';
import dianteiroChapa from '../assets/blends/dianteiro-chapa.webp';
import tallBombom from '../assets/blends/tall-bombom.webp';
import flameGrill from '../assets/blends/flame-grill.webp';
import wagyuPrime from '../assets/blends/wagyu-prime.webp';
import dryAged from '../assets/blends/dry-aged.webp';
import xSaladaFresco from '../assets/blends/x-salada-fresco.webp';
import smashPicles from '../assets/blends/smash-picles.webp';
import brisketCebola from '../assets/blends/brisket-cebola.webp';
import maminhaGrelhada from '../assets/blends/maminha-grelhada.webp';
import smashCheddar from '../assets/blends/smash-cheddar.webp';
import xBaconChapa from '../assets/blends/x-bacon-chapa.webp';
import smashAlho from '../assets/blends/smash-alho.webp';

import newPhoto0 from '../assets/blends/salada-gergelim.webp';
import newPhoto1 from '../assets/blends/churrasco-rustico.webp';
import newPhoto2 from '../assets/blends/duplo-cheddar.webp';
import newPhoto3 from '../assets/blends/queijo-ovo.webp';
import newPhoto4 from '../assets/blends/cogumelos-creme.webp';
import newPhoto5 from '../assets/blends/pimenta-fresca.webp';
import newPhoto6 from '../assets/blends/cebola-crocante.webp';
import newPhoto7 from '../assets/blends/cebola-queijo.webp';
import newPhoto8 from '../assets/blends/bacon-salada.webp';
import newPhoto9 from '../assets/blends/queijo-classico.webp';

import catalogPhoto0 from '../assets/blends/grelhado-salada.webp';
import catalogPhoto1 from '../assets/blends/queijo-picles.webp';
import catalogPhoto2 from '../assets/blends/queijo-cebola-brioche.webp';
import catalogPhoto3 from '../assets/blends/grelhado-artesanal.webp';
import catalogPhoto4 from '../assets/blends/smash-picles-brioche.webp';
import catalogPhoto5 from '../assets/blends/smash-duplo-picles.webp';
import catalogPhoto6 from '../assets/blends/grelhado-pao-rustico.webp';
import catalogPhoto7 from '../assets/blends/steakhouse-brioche.webp';
import catalogPhoto8 from '../assets/blends/angus-gergelim.webp';
import catalogPhoto9 from '../assets/blends/caseiro-salada.webp';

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

const MONTAGEM_PHOTOS: Record<string, string> = {
  'X-Salada Clássico': montagem1,
  'Smash Double': montagem2,
  'Smash Bacon': montagem3,
  'Smash Egg': montagem4,
  'Brisket Blend': montagem5,
  'Smash Trufado': montagem6,
  'Smash Jalapeño': montagem7,
  'Smash Crispy': montagem8,
  'Smash BBQ': montagem9,
  'Smash Pickle': montagem10,
  'X-Salada Artesanal': montagem11,
  'Ribeye Burger': montagem12,
  'Smash Onion': montagem13,
  'X-Salada Caseiro': montagem14,
  'Bullguer (Standard)': standardBrioche,
};

export function getBlendImage(blend: SuggestedBlend): {
  key: BlendPhotoKey;
  src: string;
  alt: string;
} {
  const key = resolveBlendPhotoKey(blend);
  return {
    key,
    src: MONTAGEM_PHOTOS[blend.name] ?? BLEND_PHOTO_SOURCES[key],
    alt: MONTAGEM_PHOTOS[blend.name] ? `Imagem ilustrativa do hambúrguer ${blend.name}` : BLEND_PHOTO_META[key].alt,
  };
}
