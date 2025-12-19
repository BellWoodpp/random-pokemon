import type { Metadata } from "next";
import RandomPokemonGenerator from "./_components/RandomPokemonGenerator";

export const metadata: Metadata = {
  title: "Random Pokemon Generator Hub",
  description:
    "Tap into live data synced from PokeAPI, save favourites, and explore themed lineups with type and generation filters.",
  alternates: { canonical: "https://randompokemongenerators.com/" },
};

export default function HomePage() {
  return <RandomPokemonGenerator />;
}
