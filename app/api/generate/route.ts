export async function POST(req: Request) {
  const { idea } = await req.json();

  const slides = [
    {
      title: "Hook",
      content: `Ever wondered why ${idea} is so hard to remember? 🤔`,
    },
    {
      title: "The Problem",
      content: `${idea} doesn't stick because our brain naturally forgets information over time.`,
    },
    {
      title: "What’s Happening?",
      content:
        "This is called the forgetting curve — without revision, we lose up to 70% of what we learn.",
    },
    {
      title: "Why It Matters",
      content: `If students keep forgetting ${idea}, it affects confidence and long-term learning.`,
    },
    {
      title: "The Fix",
      content:
        "Spaced repetition and active recall can dramatically improve retention.",
    },
    {
      title: "Pro Tip",
      content: `Instead of re-reading ${idea}, practice it actively with questions.`,
    },
    {
      title: "CTA",
      content:
        "Start learning smarter, not harder. Save this post for later! 🚀",
    },
  ];

  return Response.json({ slides });
}