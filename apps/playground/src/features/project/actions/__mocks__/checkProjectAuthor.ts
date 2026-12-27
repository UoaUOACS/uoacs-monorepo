import { fn } from "storybook/test"

// A spy, so a story can override ownership with `mocked(isCurrentUserProjectAuthor).mockResolvedValue`
export const isCurrentUserProjectAuthor = fn(async (_projectID: string): Promise<boolean> => false)
