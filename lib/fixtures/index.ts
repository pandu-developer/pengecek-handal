import rawHandSprayer from "./hand-sprayer.json";
import rawKomposter from "./komposter.json";

export interface Fixture {
  slug: string;
  title: string;
  url: string;
  expectedWords: number;
  tags: string[];
  categories: string[];
  html: string;
}

export const FIXTURES: Fixture[] = [
  rawHandSprayer as unknown as Fixture,
  rawKomposter as unknown as Fixture,
];

export function findFixture(slug: string): Fixture | undefined {
  return FIXTURES.find((fixture) => fixture.slug === slug);
}
