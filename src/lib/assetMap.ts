import heroGlassCore from '../assets/images/trojax_hero_glass_core_1797513350007.jpg';
import heroSpatialMonolith from '../assets/images/trojax_hero_spatial_monolith_1797513349474.jpg';
import solutionBlueprint from '../assets/images/trojax_solution_blueprint_1797513351287.jpg';
import trogymAbstract from '../assets/images/trojax_trogym_abstract_1797513350192.jpg';

const STATIC_ASSET_MAP: Record<string, string> = {
  '/src/assets/images/trojax_hero_glass_core_1797513350007.jpg': heroGlassCore,
  '/src/assets/images/trojax_hero_spatial_monolith_1797513349474.jpg': heroSpatialMonolith,
  '/src/assets/images/trojax_solution_blueprint_1797513351287.jpg': solutionBlueprint,
  '/src/assets/images/trojax_trogym_abstract_1797513350192.jpg': trogymAbstract,
};

export const BUNDLED_STUDIO_VISUALS = {
  heroGlassCore,
  heroSpatialMonolith,
  solutionBlueprint,
  trogymAbstract,
};

export function resolveBundledAsset(url?: string): string {
  if (!url) return '';
  return STATIC_ASSET_MAP[url] ?? url;
}
