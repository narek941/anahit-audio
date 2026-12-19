import type { Game } from "../../../types/storeContent.types";

export const MOCK_GAMES: readonly Game[] = [
  { id: "treasureHunt", title: "Treasure Hunt", description: "Follow audio clues to find hidden treasure." },
  { id: "musicalFreeze", title: "Musical Freeze", description: "Dance until the music stops!" },
  { id: "simonSays", title: "Simon Says", description: "Listen carefully and follow the leader." },
  { id: "guessTheAnimal", title: "Guess the Animal", description: "Guess the animal from its sound." },
  { id: "rhythmChallenge", title: "Rhythm Challenge", description: "Clap along to the beat." },
  { id: "memoryGame", title: "Memory Game", description: "Match pairs of sounds and pictures." },
  { id: "alphabetAdventure", title: "Alphabet Adventure", description: "Explore the alphabet, one letter at a time." },
  { id: "mathAdventure", title: "Math Adventure", description: "Count and solve puzzles along the way." },
  { id: "buildAStory", title: "Build a Story", description: "Pick characters and build your own tale." },
];
