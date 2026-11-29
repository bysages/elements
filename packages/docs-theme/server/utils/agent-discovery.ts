import type { H3Event } from "h3";

export interface AgentPageListing {
  route: string;
  title?: string;
  description?: string;
  section?: string;
  url: string;
  rawUrl: string;
}

export interface AgentDocument {
  markdown: string;
  title?: string;
  description?: string;
  canonicalUrl: string;
}

interface DiscoveryModule {
  listAgentPages(
    event: H3Event,
    options?: { search?: string; prefix?: string; includeExcluded?: boolean },
  ): Promise<AgentPageListing[]>;
  getAgentDocument(
    event: H3Event,
    route: string,
    options?: { sections?: string[]; includeExcluded?: boolean },
  ): Promise<AgentDocument | { redirect: string } | null>;
}

/** A variable keeps Nitro's generated alias out of the bare TS module graph;
 * it is resolved normally by Nitro at runtime. */
async function loadDiscovery(): Promise<DiscoveryModule> {
  const specifier = "#agent-discovery";
  return (await import(specifier)) as DiscoveryModule;
}

export async function listAgentPages(event: H3Event): Promise<AgentPageListing[]> {
  const discovery = await loadDiscovery();
  return discovery.listAgentPages(event);
}

export async function getAgentDocument(
  event: H3Event,
  route: string,
): Promise<AgentDocument | { redirect: string } | null> {
  const discovery = await loadDiscovery();
  return discovery.getAgentDocument(event, route);
}
