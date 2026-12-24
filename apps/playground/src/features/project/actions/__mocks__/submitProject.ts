import { fn } from "storybook/test"
import type { SubmitProjectResult } from "../submitProject"

// A spy, so a story can return an error with `mocked(submitProject).mockResolvedValue`
export const submitProject = fn(async (_id: string): Promise<SubmitProjectResult> => ({ ok: true }))
