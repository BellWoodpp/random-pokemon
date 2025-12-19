"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import PageShell from "./PageShell";

type BasicPokemon = {
  id: number;
  name: string;
  sprite: string | null;
  types: string[];
};

type Trainer = {
  id: string;
  name: string;
  image: string;
  region: string;
  specialties: string[];
  tagline: string;
};

type DetailedPokemon = BasicPokemon & {
  height: number;
  weight: number;
  abilities: string[];
  stats: { name: string; value: number }[];
  flavorText?: string;
  generation?: string;
  isLegendary?: boolean;
  isMythical?: boolean;
  isBaby?: boolean;
  evolutionStage?: number;
  isFinalEvolution?: boolean;
  nature?: string;
  gender?: string;
  availableForms?: string[];
};

const fallbackSprite = "/pokeball-placeholder.svg";

const natureOptions = [
  "Hardy",
  "Lonely",
  "Brave",
  "Adamant",
  "Naughty",
  "Bold",
  "Docile",
  "Relaxed",
  "Impish",
  "Lax",
  "Timid",
  "Hasty",
  "Serious",
  "Jolly",
  "Naive",
  "Modest",
  "Mild",
  "Quiet",
  "Bashful",
  "Rash",
  "Calm",
  "Gentle",
  "Sassy",
  "Careful",
  "Quirky",
];

const genderOptions = ["male", "female", "genderless"];

const trainerList: Trainer[] = [
  { id: "ash", name: "Ash Ketchum", image: "/trainers/ash.png", region: "Kanto", specialties: ["All"], tagline: "Pikachu, I choose you!" },
  { id: "serena", name: "Serena", image: "/trainers/serena.png", region: "Kalos", specialties: ["Performances"], tagline: "Time to shine!" },
  { id: "cynthia", name: "Cynthia", image: "/trainers/cynthia.png", region: "Sinnoh", specialties: ["Champions"], tagline: "True strength is patience." },
  { id: "dawn", name: "Dawn", image: "/trainers/dawn.png", region: "Sinnoh", specialties: ["Contests"], tagline: "No need to worry!" },
  { id: "misty", name: "Misty", image: "/trainers/misty.png", region: "Kanto", specialties: ["Water"], tagline: "Make a splash!" },
  { id: "brock", name: "Brock", image: "/trainers/brock.png", region: "Kanto", specialties: ["Rock"], tagline: "Rock-solid defense!" },
  { id: "leon", name: "Leon", image: "/trainers/leon.png", region: "Galar", specialties: ["Champions"], tagline: "Unbeatable Leon!" },
];

const legendaryOptions = [
  { value: "all", label: "Select All" },
  { value: "legendary", label: "Legendary" },
  { value: "mythical", label: "Mythical" },
  { value: "non-legendary", label: "Non-Legendary" },
];

const finalEvolutionFilterOptions = [
  { value: "true", label: "Final Evolutions" },
  { value: "false", label: "Non-Final Evolutions" },
];

const evolutionStageFilterOptions = [
  { value: "1", label: "Stage 1" },
  { value: "2", label: "Stage 2" },
  { value: "3", label: "Stage 3" },
];

const formsOptions = [
  { value: "mega", label: "Mega Evolutions" },
  { value: "gigantamax", label: "Gigantamax" },
  { value: "regional", label: "Regional Forms" },
  { value: "paradox", label: "Paradox Forms" },
  { value: "alolan", label: "Alolan Forms" },
  { value: "galarian", label: "Galarian Forms" },
];

const generationOptions = [
  { value: "generation-i", label: "Generation I (Kanto)" },
  { value: "generation-ii", label: "Generation II (Johto)" },
  { value: "generation-iii", label: "Generation III (Hoenn)" },
  { value: "generation-iv", label: "Generation IV (Sinnoh)" },
  { value: "generation-v", label: "Generation V (Unova)" },
  { value: "generation-vi", label: "Generation VI (Kalos)" },
  { value: "generation-vii", label: "Generation VII (Alola)" },
  { value: "generation-viii", label: "Generation VIII (Galar)" },
  { value: "generation-ix", label: "Generation IX (Paldea)" },
];

type TypeOption = { name: string; display: string };

const fetchDetailedPokemon = async (
  identifier: string | number,
  options?: {
    includeGender?: boolean;
    includeNature?: boolean;
    includeTrainer?: boolean;
    availableForms?: string[];
  },
): Promise<DetailedPokemon> => {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${identifier}`);
  if (!response.ok) throw new Error("Failed to fetch Pokémon data");
  const data = await response.json();

  const speciesRes = await fetch(data.species.url);
  const speciesData = await speciesRes.json();
  const generation = speciesData?.generation?.name ?? "Unknown";
  const isLegendary = Boolean(speciesData?.is_legendary);
  const isMythical = Boolean(speciesData?.is_mythical);
  const isBaby = Boolean(speciesData?.is_baby);

  let evolutionStage = 1;
  let isFinalEvolution = true;
  if (speciesData?.evolution_chain?.url) {
    try {
      const chainRes = await fetch(speciesData.evolution_chain.url);
      const chainData = await chainRes.json();
      const findStage = (node: any, currentStage: number): [number, boolean] => {
        if (!node || !node.evolves_to?.length) {
          return [currentStage, true];
        }
        for (const evo of node.evolves_to) {
          const [stage, final] = findStage(evo, currentStage + 1);
          if (node.species?.name === data.name) {
            return [currentStage, !node.evolves_to.length];
          }
          if (final === false) {
            return [stage, false];
          }
        }
        return [currentStage, false];
      };
      const [stage, final] = findStage(chainData.chain, 1);
      evolutionStage = stage;
      isFinalEvolution = final;
    } catch {
      evolutionStage = 1;
      isFinalEvolution = true;
    }
  }

  const abilities = (data.abilities || []).map((a: any) => a.ability?.name);
  const stats = (data.stats || []).map((s: any) => ({ name: s.stat?.name, value: s.base_stat }));
  const availableForms = options?.availableForms || [];

  return {
    id: data.id,
    name: data.name,
    sprite: data.sprites?.other?.["official-artwork"]?.front_default ?? data.sprites?.front_default ?? null,
    types: (data.types || []).map((t: any) => t.type?.name),
    height: data.height,
    weight: data.weight,
    abilities,
    stats,
    generation,
    isLegendary,
    isMythical,
    isBaby,
    evolutionStage,
    isFinalEvolution,
    nature: options?.includeNature ? natureOptions[Math.floor(Math.random() * natureOptions.length)] : undefined,
    gender: options?.includeGender ? genderOptions[Math.floor(Math.random() * genderOptions.length)] : undefined,
    availableForms,
  };
};

const fetchBasicPokemon = async (identifier: string | number): Promise<BasicPokemon> => {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${identifier}`);
  if (!response.ok) throw new Error("Failed to fetch Pokémon");
  const data = await response.json();
  return {
    id: data.id,
    name: data.name,
    sprite: data.sprites?.other?.["official-artwork"]?.front_default ?? data.sprites?.front_default ?? null,
    types: (data.types || []).map((t: any) => t.type?.name),
  };
};

const fetchTypeOptions = async (): Promise<TypeOption[]> => {
  const res = await fetch("https://pokeapi.co/api/v2/type");
  if (!res.ok) throw new Error("Unable to fetch types");
  const data = await res.json();
  return (data.results || [])
    .filter((t: any) => !["unknown", "shadow"].includes(t.name))
    .map((t: any) => ({ name: t.name, display: t.name }));
};

const fetchByType = async (type: string) => {
  const res = await fetch(`https://pokeapi.co/api/v2/type/${type}`);
  if (!res.ok) throw new Error("Unable to fetch type data");
  const data = await res.json();
  const list = data.pokemon || [];
  const results = await Promise.all(list.map((entry: any) => fetchBasicPokemon(entry.pokemon.name)));
  return results;
};

const fetchByGeneration = async (generationId: string) => {
  const res = await fetch(`https://pokeapi.co/api/v2/generation/${generationId}`);
  if (!res.ok) throw new Error("Unable to fetch generation data");
  const data = await res.json();
  const list = data.pokemon_species || [];
  const results = await Promise.all(list.map((entry: any) => fetchBasicPokemon(entry.name)));
  return results;
};

export default function RandomPokemonGenerator() {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [filterMessage, setFilterMessage] = useState("");
  const [searchError, setSearchError] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [filterLoading, setFilterLoading] = useState(false);

  const [typeOptions, setTypeOptions] = useState<TypeOption[]>([]);
  const [selectedType, setSelectedType] = useState("");
  const [selectedGeneration, setSelectedGeneration] = useState("");

  const [generatedPokemons, setGeneratedPokemons] = useState<DetailedPokemon[]>([]);
  const [displayPokemons, setDisplayPokemons] = useState<DetailedPokemon[]>([]);
  const [favourites, setFavourites] = useState<DetailedPokemon[]>([]);
  const [searchResults, setSearchResults] = useState<DetailedPokemon[]>([]);

  const [generateLegendaryFilters, setGenerateLegendaryFilters] = useState<string[]>([]);
  const [generateFinalEvolutionFilters, setGenerateFinalEvolutionFilters] = useState<string[]>([]);
  const [generateEvolutionStages, setGenerateEvolutionStages] = useState<string[]>([]);
  const [generateTypes, setGenerateTypes] = useState<string[]>([]);
  const [generateRegions, setGenerateRegions] = useState<string[]>([]);
  const [selectedForms, setSelectedForms] = useState<string[]>([]);
  const [generateCount, setGenerateCount] = useState<number>(3);

  const [includeNature, setIncludeNature] = useState(true);
  const [includeGender, setIncludeGender] = useState(true);
  const [includeName, setIncludeName] = useState(true);
  const [includeTrainer, setIncludeTrainer] = useState(true);
  const [showMaleTrainers, setShowMaleTrainers] = useState(true);
  const [showFemaleTrainers, setShowFemaleTrainers] = useState(true);
  const [selectedTrainerId, setSelectedTrainerId] = useState<string>("ash");
  const [searchTerm, setSearchTerm] = useState("");

  const legendaryDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const finalDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const stageDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const typeDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const regionDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const formsDetailsRef = useRef<HTMLDetailsElement | null>(null);

  const availableTrainers = useMemo(() => {
    return trainerList.filter((t) => {
      if (!includeTrainer) return false;
      if (t.name === "Ash Ketchum") return true;
      if (t.name === "Leon") return showMaleTrainers;
      if (["Serena", "Dawn", "Misty"].includes(t.name)) return showFemaleTrainers;
      return true;
    });
  }, [includeTrainer, showFemaleTrainers, showMaleTrainers]);

  useEffect(() => {
    setGenerateLegendaryFilters(["all"]);
    setGenerateFinalEvolutionFilters(["true", "false"]);
    setGenerateEvolutionStages(["1", "2", "3"]);
    setGenerateRegions(generationOptions.map((g) => g.value));
    setGenerateTypes([]);
    fetchTypeOptions()
      .then((opts) => setTypeOptions(opts))
      .catch(() => setTypeOptions([]));
  }, []);

  useEffect(() => {
    if (availableTrainers.length && !availableTrainers.find((t) => t.id === selectedTrainerId)) {
      setSelectedTrainerId(availableTrainers[0]?.id || "");
    }
  }, [availableTrainers, selectedTrainerId]);

  const isAllLegendarySelected = generateLegendaryFilters.includes("all");
  const isAllFinalEvolutionSelected = generateFinalEvolutionFilters.length === finalEvolutionFilterOptions.length;
  const isAllEvolutionStagesSelected = generateEvolutionStages.length === evolutionStageFilterOptions.length;
  const isAllTypesSelected = generateTypes.length === typeOptions.length && typeOptions.length > 0;
  const isAllRegionsSelected = generateRegions.length === generationOptions.length;
  const isAllFormsSelected = selectedForms.length === formsOptions.length;

  const legendarySummary = isAllLegendarySelected
    ? "All legendary statuses"
    : generateLegendaryFilters.length
      ? `${generateLegendaryFilters.length} selected`
      : "Any status";

  const finalEvolutionSummary = isAllFinalEvolutionSelected
    ? "All evolution states"
    : generateFinalEvolutionFilters.length
      ? `${generateFinalEvolutionFilters.length} selected`
      : "Any evolution state";

  const evolutionStageSummary = isAllEvolutionStagesSelected
    ? "All stages"
    : generateEvolutionStages.length
      ? `${generateEvolutionStages.length} selected`
      : "Any stage";

  const typeSummary = isAllTypesSelected
    ? "All types"
    : generateTypes.length
      ? `${generateTypes.length} selected`
      : "Any type";

  const regionSummary = isAllRegionsSelected
    ? "All regions"
    : generateRegions.length
      ? `${generateRegions.length} selected`
      : "Any region";

  const formsSummary = isAllFormsSelected
    ? "All forms"
    : selectedForms.length
      ? `${selectedForms.length} selected`
      : "Any form";

  const currentTrainer = useMemo(() => {
    if (!includeTrainer) return null;
    return availableTrainers.find((t) => t.id === selectedTrainerId) || availableTrainers[0] || null;
  }, [includeTrainer, availableTrainers, selectedTrainerId]);

  const genderSymbol = (gender?: string) => {
    if (gender === "male") return "♂";
    if (gender === "female") return "♀";
    return "Ø";
  };

  const genderClass = (gender?: string) => {
    if (gender === "male") return "male";
    if (gender === "female") return "female";
    return "genderless";
  };

  const natureLabel = (nature?: string) => nature || "—";

  const formLabel = (form: string) => {
    const found = formsOptions.find((f) => f.value === form);
    return found?.label ?? form;
  };

  const matchesFormCategory = (available: string[], form: string) => available.includes(form);

  const filterPokemonBySelections = (pokemons: DetailedPokemon[]) => {
    return pokemons.filter((p) => {
      if (!isAllLegendarySelected) {
        const wantLegendary = generateLegendaryFilters.includes("legendary");
        const wantMythical = generateLegendaryFilters.includes("mythical");
        const wantNon = generateLegendaryFilters.includes("non-legendary");
        const passLegendary =
          (wantLegendary && p.isLegendary) ||
          (wantMythical && p.isMythical) ||
          (wantNon && !p.isLegendary && !p.isMythical);
        if (!passLegendary) return false;
      }

      if (!isAllFinalEvolutionSelected) {
        const wantFinal = generateFinalEvolutionFilters.includes("true");
        const wantNonFinal = generateFinalEvolutionFilters.includes("false");
        if (p.isFinalEvolution && !wantFinal) return false;
        if (!p.isFinalEvolution && !wantNonFinal) return false;
      }

      if (!isAllEvolutionStagesSelected) {
        const matchesStage = generateEvolutionStages.includes(String(p.evolutionStage || 1));
        if (!matchesStage) return false;
      }

      if (generateTypes.length && !generateTypes.every((t) => p.types.includes(t))) return false;
      if (generateRegions.length && !generateRegions.includes(p.generation || "")) return false;

      if (selectedForms.length && p.availableForms) {
        const hasForm = selectedForms.some((form) => matchesFormCategory(p.availableForms!, form));
        if (!hasForm) return false;
      }

      return true;
    });
  };

  const randomSample = async (pool: any[], desiredCount: number) => {
    const fetched: DetailedPokemon[] = [];
    let attemptsLeft = desiredCount * 10;
    while (fetched.length < desiredCount && attemptsLeft > 0) {
      attemptsLeft -= 1;
      const candidate = pool[Math.floor(Math.random() * pool.length)];
      const already = fetched.find((p) => p.id === candidate.id);
      if (already) continue;
      try {
        const pokemon = await fetchDetailedPokemon(candidate.name || candidate.id, {
          includeGender,
          includeNature,
          availableForms: selectedForms,
        });
        fetched.push(pokemon);
      } catch {
        // ignore
      }
    }
    return fetched;
  };

  const getRandomPokemon = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      let pool: BasicPokemon[] = [];

      if (selectedType) {
        setFilterMessage(`Filtering by type: ${selectedType}`);
        const byType = await fetchByType(selectedType);
        pool = byType;
      } else if (selectedGeneration) {
        setFilterMessage(`Filtering by generation: ${selectedGeneration}`);
        const byGen = await fetchByGeneration(selectedGeneration);
        pool = byGen;
      } else {
        // Fallback: use first 300 Pokémon
        const ids = Array.from({ length: 300 }, (_, i) => i + 1);
        const basic = await Promise.all(ids.map((id) => fetchBasicPokemon(id)));
        pool = basic;
      }

      const filteredPool = pool.filter((p) => {
        if (generateTypes.length && !generateTypes.every((t) => p.types.includes(t))) return false;
        return true;
      });

      const sampled = await randomSample(filteredPool, generateCount);
      const filtered = filterPokemonBySelections(sampled);

      if (!filtered.length) {
        setErrorMessage("No Pokémon matched your filters. Try fewer constraints.");
        setGeneratedPokemons([]);
        setDisplayPokemons([]);
      } else {
        setGeneratedPokemons(filtered);
        setDisplayPokemons(filtered);
      }
    } catch (error: any) {
      setErrorMessage(error?.message || "Failed to generate Pokémon.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setSearchLoading(true);
    setSearchError("");
    try {
      const pokemon = await fetchDetailedPokemon(searchTerm.trim().toLowerCase(), {
        includeGender,
        includeNature,
        availableForms: selectedForms,
      });
      setSearchResults([pokemon]);
    } catch (error: any) {
      setSearchError(error?.message || "Could not find that Pokémon.");
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleFilter = async () => {
    setFilterLoading(true);
    setFilterMessage("");
    try {
      if (!selectedType && !selectedGeneration) {
        setFilterMessage("Showing all Pokémon. Select a type or generation to filter.");
        setDisplayPokemons(generatedPokemons);
        return;
      }

      let pool: DetailedPokemon[] = [];
      if (selectedType) {
        setFilterMessage(`Filtering by type: ${selectedType}`);
        const byType = await fetchByType(selectedType);
        const detailed = await Promise.all(byType.slice(0, 30).map((p) => fetchDetailedPokemon(p.name)));
        pool = detailed;
      }
      if (selectedGeneration) {
        setFilterMessage(`Filtering by generation: ${selectedGeneration}`);
        const byGen = await fetchByGeneration(selectedGeneration);
        const detailed = await Promise.all(byGen.slice(0, 30).map((p) => fetchDetailedPokemon(p.name)));
        pool = pool.length ? pool.concat(detailed) : detailed;
      }

      const filtered = filterPokemonBySelections(pool);
      setDisplayPokemons(filtered);
      if (!filtered.length) {
        setFilterMessage("No Pokémon matched your filter selection.");
      }
    } catch (error: any) {
      setFilterMessage(error?.message || "Filter failed.");
    } finally {
      setFilterLoading(false);
    }
  };

  useEffect(() => {
    handleFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedType, selectedGeneration, generateTypes, generateRegions, selectedForms, generateLegendaryFilters, generateFinalEvolutionFilters, generateEvolutionStages]);

  const addFavourite = (pokemon: DetailedPokemon) => {
    setFavourites((prev) => {
      if (prev.find((p) => p.id === pokemon.id)) return prev;
      return [...prev, pokemon];
    });
  };

  const removeFavourite = (id: number) => {
    setFavourites((prev) => prev.filter((p) => p.id !== id));
  };

  const clearSelection = () => {
    setGeneratedPokemons([]);
    setDisplayPokemons([]);
    setSearchResults([]);
    setErrorMessage("");
  };

  const resetLegendaryFilters = () => {
    setGenerateLegendaryFilters([]);
  };

  const toggleLegendaryAll = (checked: boolean) => {
    setGenerateLegendaryFilters(checked ? ["all"] : []);
  };

  const resetFinalEvolutionFilters = () => setGenerateFinalEvolutionFilters([]);
  const toggleFinalEvolutionAll = (checked: boolean) =>
    setGenerateFinalEvolutionFilters(checked ? finalEvolutionFilterOptions.map((o) => o.value) : []);

  const resetEvolutionStages = () => setGenerateEvolutionStages([]);
  const toggleEvolutionStageAll = (checked: boolean) =>
    setGenerateEvolutionStages(checked ? evolutionStageFilterOptions.map((o) => o.value) : []);

  const resetTypes = () => setGenerateTypes([]);
  const toggleTypeAll = (checked: boolean) => setGenerateTypes(checked ? typeOptions.map((t) => t.name) : []);

  const resetRegions = () => setGenerateRegions([]);
  const toggleRegionAll = (checked: boolean) =>
    setGenerateRegions(checked ? generationOptions.map((g) => g.value) : []);

  const resetForms = () => setSelectedForms([]);
  const toggleFormsAll = (checked: boolean) =>
    setSelectedForms(checked ? formsOptions.map((f) => f.value) : []);

  return (
    <PageShell>
      <article className="generator">
        <section className="primary-card">
          {loading ? (
            <div className="loading-overlay" aria-live="polite">
              <div className="spinner" role="status" aria-label="Generating Pokémon">
                <span className="spinner__circle" />
              </div>
            </div>
          ) : null}
          <div className="intro">
            <h1>Random Pokémon Generator Hub</h1>
            <p>
              Tap into live data synced from PokeAPI, save favourites to your private roster, and explore themed lineups
              with type and generation filters. The interface is tuned for speedy catch-ups whether you are planning draft
              leagues, co-op raids, or classroom activities.
            </p>
          </div>

          <div className="actions">
            <div className="quantity dropdown">
              <span>Legendary Status</span>
              <details className="multi-select" ref={legendaryDetailsRef}>
                <summary>{legendarySummary}</summary>
                <div className="multi-select-options">
                  <button
                    type="button"
                    className="multi-select-clear"
                    onClick={resetLegendaryFilters}
                    disabled={!generateLegendaryFilters.length || loading}
                  >
                    Clear Selection
                  </button>
                  {legendaryOptions.map((legend) => (
                    <label key={legend.value} className="multi-select-option">
                      <input
                        type="checkbox"
                        checked={
                          legend.value === "all"
                            ? isAllLegendarySelected
                            : generateLegendaryFilters.includes(legend.value)
                        }
                        onChange={(e) => {
                          if (legend.value === "all") {
                            toggleLegendaryAll(e.target.checked);
                          } else {
                            if (e.target.checked) {
                              setGenerateLegendaryFilters((prev) => [...prev.filter((v) => v !== "all"), legend.value]);
                            } else {
                              setGenerateLegendaryFilters((prev) => prev.filter((v) => v !== legend.value));
                            }
                          }
                        }}
                        disabled={loading}
                      />
                      <span>{legend.label}</span>
                    </label>
                  ))}
                </div>
              </details>
            </div>

            <div className="quantity dropdown">
              <span>Final Evolution</span>
              <details className="multi-select" ref={finalDetailsRef}>
                <summary>{finalEvolutionSummary}</summary>
                <div className="multi-select-options">
                  <button
                    type="button"
                    className="multi-select-clear"
                    onClick={resetFinalEvolutionFilters}
                    disabled={!generateFinalEvolutionFilters.length || loading}
                  >
                    Clear Selection
                  </button>
                  <label className="multi-select-option">
                    <input
                      type="checkbox"
                      checked={isAllFinalEvolutionSelected}
                      onChange={(e) => toggleFinalEvolutionAll(e.target.checked)}
                      disabled={loading}
                    />
                    <span>Select All</span>
                  </label>
                  {finalEvolutionFilterOptions.map((option) => (
                    <label key={option.value} className="multi-select-option">
                      <input
                        type="checkbox"
                        checked={generateFinalEvolutionFilters.includes(option.value)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setGenerateFinalEvolutionFilters((prev) => [...prev, option.value]);
                          } else {
                            setGenerateFinalEvolutionFilters((prev) =>
                              prev.filter((v) => v !== option.value),
                            );
                          }
                        }}
                        disabled={loading}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </details>
            </div>

            <div className="quantity dropdown">
              <span>Evolution Stage</span>
              <details className="multi-select" ref={stageDetailsRef}>
                <summary>{evolutionStageSummary}</summary>
                <div className="multi-select-options">
                  <button
                    type="button"
                    className="multi-select-clear"
                    onClick={resetEvolutionStages}
                    disabled={!generateEvolutionStages.length || loading}
                  >
                    Clear Selection
                  </button>
                  <label className="multi-select-option">
                    <input
                      type="checkbox"
                      checked={isAllEvolutionStagesSelected}
                      onChange={(e) => toggleEvolutionStageAll(e.target.checked)}
                      disabled={loading}
                    />
                    <span>Select All</span>
                  </label>
                  {evolutionStageFilterOptions.map((stage) => (
                    <label key={stage.value} className="multi-select-option">
                      <input
                        type="checkbox"
                        checked={generateEvolutionStages.includes(stage.value)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setGenerateEvolutionStages((prev) => [...prev, stage.value]);
                          } else {
                            setGenerateEvolutionStages((prev) => prev.filter((v) => v !== stage.value));
                          }
                        }}
                        disabled={loading}
                      />
                      <span>{stage.label}</span>
                    </label>
                  ))}
                </div>
              </details>
            </div>

            <div className="quantity dropdown">
              <span>Types</span>
              <details className="multi-select" ref={typeDetailsRef}>
                <summary>{typeSummary}</summary>
                <div className="multi-select-options">
                  <button
                    type="button"
                    className="multi-select-clear"
                    onClick={resetTypes}
                    disabled={!generateTypes.length || loading}
                  >
                    Clear Selection
                  </button>
                  <label className="multi-select-option">
                    <input
                      type="checkbox"
                      checked={isAllTypesSelected}
                      onChange={(e) => toggleTypeAll(e.target.checked)}
                      disabled={loading || !typeOptions.length}
                    />
                    <span>Select All</span>
                  </label>
                  {typeOptions.map((type) => (
                    <label key={type.name} className="multi-select-option">
                      <input
                        type="checkbox"
                        checked={generateTypes.includes(type.name)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setGenerateTypes((prev) => [...prev, type.name]);
                          } else {
                            setGenerateTypes((prev) => prev.filter((t) => t !== type.name));
                          }
                        }}
                        disabled={loading}
                      />
                      <span>{type.display}</span>
                    </label>
                  ))}
                </div>
              </details>
            </div>

            <div className="quantity dropdown">
              <span>Regions</span>
              <details className="multi-select" ref={regionDetailsRef}>
                <summary>{regionSummary}</summary>
                <div className="multi-select-options">
                  <button
                    type="button"
                    className="multi-select-clear"
                    onClick={resetRegions}
                    disabled={!generateRegions.length || loading}
                  >
                    Clear Selection
                  </button>
                  <label className="multi-select-option">
                    <input
                      type="checkbox"
                      checked={isAllRegionsSelected}
                      onChange={(e) => toggleRegionAll(e.target.checked)}
                      disabled={loading}
                    />
                    <span>Select All</span>
                  </label>
                  {generationOptions.map((gen) => (
                    <label key={gen.value} className="multi-select-option">
                      <input
                        type="checkbox"
                        checked={generateRegions.includes(gen.value)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setGenerateRegions((prev) => [...prev, gen.value]);
                          } else {
                            setGenerateRegions((prev) => prev.filter((g) => g !== gen.value));
                          }
                        }}
                        disabled={loading}
                      />
                      <span>{gen.label}</span>
                    </label>
                  ))}
                </div>
              </details>
            </div>

            <label className="quantity quantity--compact">
              <span>Pokémon Count</span>
              <select
                value={generateCount}
                onChange={(e) => setGenerateCount(Number(e.target.value))}
                disabled={loading}
              >
                {Array.from({ length: 6 }, (_, i) => i + 1).map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>

            <div className="inline-checkbox-group">
              <label className="inline-checkbox">
                <input
                  type="checkbox"
                  checked={includeNature}
                  onChange={(e) => setIncludeNature(e.target.checked)}
                  disabled={loading}
                />
                <span>Natures</span>
              </label>
              <label className="inline-checkbox">
                <input
                  type="checkbox"
                  checked={includeGender}
                  onChange={(e) => setIncludeGender(e.target.checked)}
                  disabled={loading}
                />
                <span>Genders</span>
              </label>
              <label className="inline-checkbox">
                <input
                  type="checkbox"
                  checked={includeName}
                  onChange={(e) => setIncludeName(e.target.checked)}
                  disabled={loading}
                />
                <span>Name</span>
              </label>
              <label className="inline-checkbox">
                <input
                  type="checkbox"
                  checked={includeTrainer}
                  onChange={(e) => setIncludeTrainer(e.target.checked)}
                  disabled={loading}
                />
                <span>Trainer</span>
              </label>
              <label className="inline-checkbox">
                <input
                  type="checkbox"
                  checked={showMaleTrainers}
                  onChange={(e) => setShowMaleTrainers(e.target.checked)}
                  disabled={!includeTrainer || loading}
                />
                <span>Man</span>
              </label>
              <label className="inline-checkbox">
                <input
                  type="checkbox"
                  checked={showFemaleTrainers}
                  onChange={(e) => setShowFemaleTrainers(e.target.checked)}
                  disabled={!includeTrainer || loading}
                />
                <span>Woman</span>
              </label>
            </div>

            {includeTrainer && availableTrainers.length ? (
              <label className="trainer-select-wrapper">
                <span className="trainer-select-label">Select Protagonist</span>
                <select
                  className="trainer-select"
                  value={selectedTrainerId}
                  onChange={(e) => setSelectedTrainerId(e.target.value)}
                  disabled={!includeTrainer || loading || !availableTrainers.length}
                >
                  {availableTrainers.map((trainer) => (
                    <option key={trainer.id} value={trainer.id}>
                      {trainer.name} — {trainer.region}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <details className="multi-select forms-select" ref={formsDetailsRef}>
              <summary>{formsSummary}</summary>
              <div className="multi-select-options">
                <button
                  type="button"
                  className="multi-select-clear"
                  onClick={resetForms}
                  disabled={!selectedForms.length || loading}
                >
                  Clear Selection
                </button>
                <label className="multi-select-option">
                  <input
                    type="checkbox"
                    checked={isAllFormsSelected}
                    onChange={(e) => toggleFormsAll(e.target.checked)}
                    disabled={loading}
                  />
                  <span>Select All</span>
                </label>
                {formsOptions.map((form) => (
                  <label key={form.value} className="multi-select-option">
                    <input
                      type="checkbox"
                      checked={selectedForms.includes(form.value)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedForms((prev) => [...prev, form.value]);
                        } else {
                          setSelectedForms((prev) => prev.filter((f) => f !== form.value));
                        }
                      }}
                      disabled={loading}
                    />
                    <span>{form.label}</span>
                  </label>
                ))}
              </div>
            </details>

            <button type="button" className="primary" onClick={getRandomPokemon} disabled={loading}>
              {loading ? "Loading…" : "Generate Random Pokémon"}
            </button>
            <button type="button" className="ghost" onClick={clearSelection} disabled={loading || !displayPokemons.length}>
              Clear
            </button>
          </div>

          {errorMessage ? (
            <div className="status status--error">
              <p>{errorMessage}</p>
            </div>
          ) : null}
        </section>

        <div className={`content-layout ${!includeTrainer || !currentTrainer ? "content-layout--single" : ""}`}>
          {includeTrainer && currentTrainer ? (
            <div className="trainer-column">
              <aside className="trainer-card">
                <div className="trainer-card__header">
                  <img
                    src={currentTrainer.image}
                    alt={`${currentTrainer.name} artwork`}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/trainers/placeholder.png";
                    }}
                  />
                </div>
              </aside>
            </div>
          ) : null}

          <div className="pokemon-column">
            {displayPokemons.map((pokemon) => (
              <article key={pokemon.id} className="pokemon-entry">
                <span className="pokeball-icon" aria-hidden="true">
                  <img src="https://r2bucket.randompokemongenerators.com/Pok%C3%A9_Ball_icon.svg.png" alt="Poké Ball" />
                </span>
                <div className="pokemon-entry__content">
                  <img
                    src={pokemon.sprite ?? fallbackSprite}
                    alt={`${formatName(pokemon.name)} official artwork`}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = fallbackSprite;
                    }}
                  />
                  <div className="pokemon-entry__meta">
                    {includeName ? <p className="nature-chip nature-chip--name">{formatName(pokemon.name)}</p> : null}
                    {(includeNature || includeGender) && (
                      <div className="chips-row">
                        {includeNature ? (
                          <p className="nature-chip nature-chip--nature">{natureLabel(pokemon.nature)}</p>
                        ) : null}
                        {includeGender ? (
                          <p className="nature-chip nature-chip--gender">
                            <strong className={genderClass(pokemon.gender)}>{genderSymbol(pokemon.gender)}</strong>
                          </p>
                        ) : null}
                      </div>
                    )}
                    {selectedForms.length ? (
                      <p className="nature-chip nature-chip--forms">
                        {selectedForms.map((form) =>
                          pokemon.availableForms && matchesFormCategory(pokemon.availableForms, form) ? (
                            <span key={form} className="forms-chip">
                              {formLabel(form)}
                            </span>
                          ) : null,
                        )}
                      </p>
                    ) : null}
                  </div>
                </div>
                <button type="button" className="ghost" onClick={() => addFavourite(pokemon)}>
                  Save
                </button>
              </article>
            ))}
          </div>
        </div>

        <section className="tools">
          <h2>Search &amp; Filter</h2>
          <h3 className="section-subtitle">Quick Lookup Controls</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="search-form"
          >
            <label className="field">
              <span>Search by Name or Pokédex Number</span>
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                type="text"
                name="search"
                placeholder="e.g. pikachu or 25"
                disabled={searchLoading}
              />
            </label>
            <button type="submit" className="primary" disabled={searchLoading}>
              {searchLoading ? "Searching…" : "Search"}
            </button>
          </form>
          <div className="filters">
            <label className="field">
              <span>Filter by Type</span>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                disabled={filterLoading}
              >
                <option value="">All types</option>
                {typeOptions.map((type) => (
                  <option key={type.name} value={type.name}>
                    {type.display}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Filter by Generation</span>
              <select
                value={selectedGeneration}
                onChange={(e) => setSelectedGeneration(e.target.value)}
                disabled={filterLoading}
              >
                <option value="">All generations</option>
                {generationOptions.map((gen) => (
                  <option key={gen.value} value={gen.value}>
                    {gen.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {filterMessage ? (
            <section className="status status--info">
              <p>{filterMessage}</p>
            </section>
          ) : null}
          {searchError ? (
            <section className="status status--error">
              <p>{searchError}</p>
            </section>
          ) : null}

          {filterLoading ? (
            <div className="status status--info">
              <p>Loading filtered Pokémon…</p>
            </div>
          ) : null}

          {searchResults.length ? (
            <div className="results results--minimal">
              {searchResults.map((pokemon) => (
                <article key={pokemon.id} className="result-card result-card--minimal">
                  <img src={pokemon.sprite ?? fallbackSprite} alt={`${formatName(pokemon.name)} sprite`} />
                </article>
              ))}
            </div>
          ) : null}
        </section>

        <section className="favourites">
          <h2>Your Favourites</h2>
          <h3 className="section-subtitle">Saved Pokémon Lineups</h3>
          {!favourites.length ? (
            <p>You have not saved any Pokémon yet. Generate or search to start building your roster.</p>
          ) : (
            <div className="favourites-grid favourites-grid--minimal">
              {favourites.map((pokemon) => (
                <article key={pokemon.id} className="fav-card fav-card--minimal">
                  <img src={pokemon.sprite ?? fallbackSprite} alt={`${formatName(pokemon.name)} sprite`} />
                  <button type="button" className="danger" onClick={() => removeFavourite(pokemon.id)}>
                    Remove
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </article>
    </PageShell>
  );
}

const formatName = (name: string) => name.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
