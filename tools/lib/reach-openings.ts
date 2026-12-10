/**
 * Every node a conversation can open on.
 *
 * The registry treats these as openings when it checks that a scene is reachable. The
 * reach report must use the same list, or a scene a player really meets reads as dead
 * content. A generated road variant is the case that matters: the event names the
 * dialogue and the node it starts at (`sceneNode`), and that node is not always `start`.
 */

export interface OpeningEvent {
  scene?: string | undefined
  sceneNode?: string | undefined
}

export interface OpeningDialogue {
  id: string
  start: string
  entries?: readonly { node: string }[] | undefined
  counsel?: { node: string } | undefined
  nodes: Record<string, unknown>
}

export function dialogueOpenings(
  dialogue: OpeningDialogue,
  events: Iterable<OpeningEvent>,
): string[] {
  const openings = [dialogue.start]
  for (const entry of dialogue.entries ?? []) openings.push(entry.node)
  if (dialogue.counsel) openings.push(dialogue.counsel.node)
  for (const event of events) {
    if (event.scene === dialogue.id && event.sceneNode && dialogue.nodes[event.sceneNode]) {
      openings.push(event.sceneNode)
    }
  }
  return [...new Set(openings)]
}
