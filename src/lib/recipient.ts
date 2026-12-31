export const recipient = {
  name: "Nilla Ellyana",
  chapters: [
    {
      motif: "star",
      title: "Happiness",
      prompt: "Touch the glowing star",
      message: [
        "May your days be filled with happiness, Nilla. May you find a little reason to smile even on an ordinary Tuesday.",
      ],
      next: "Find a little peace",
    },
    {
      motif: "moon",
      title: "Peace",
      prompt: "Touch the crescent moon",
      message: [
        "May your heart find peace. When the world feels loud, I hope you always have a quiet place to come home to.",
      ],
      next: "Follow a dream",
    },
    {
      motif: "comet",
      title: "Dreams",
      prompt: "Send the shooting star across the sky",
      message: [
        "May everything you've been hoping for slowly find its way to you.",
      ],
      next: "Gather the memories",
    },
    {
      motif: "heart",
      title: "Beautiful Memories",
      prompt: "Touch the golden heart",
      message: [
        "Here's to more smiles, beautiful memories, and wonderful new beginnings.",
      ],
      next: "Find your letter",
    },
    {
      motif: "letter",
      title: "A Letter for Nilla",
      prompt: "Break the seal",
      message: [
        "Dear Nilla,",
        "May 2027 be kinder to you.",
        "When you look back on this year, I hope you remember the people who made you laugh, the days you surprised yourself, and the small moments you wanted to keep.",
        "Happy New Year, Nilla. ♡",
      ],
      next: "Light up the sky",
    },
  ],
  finale: { title: "Here's to 2027", closing: "Happy New Year, Nilla. ♡" },
} as const
