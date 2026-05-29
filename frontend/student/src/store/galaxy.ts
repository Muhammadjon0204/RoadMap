import { create } from 'zustand'

interface GalaxyState {
  selectedNodeId: string | null
  isPanelOpen: boolean
  isMobileMenuOpen: boolean
  selectNode: (id: string) => void
  closePanel: () => void
  toggleMobileMenu: () => void
  closeMobileMenu: () => void
}

export const useGalaxyStore = create<GalaxyState>((set) => ({
  selectedNodeId: null,
  isPanelOpen: false,
  isMobileMenuOpen: false,
  selectNode:        (id) => set({ selectedNodeId: id, isPanelOpen: true }),
  closePanel:        ()   => set({ selectedNodeId: null, isPanelOpen: false }),
  toggleMobileMenu:  ()   => set((s) => ({ isMobileMenuOpen: !s.isMobileMenuOpen })),
  closeMobileMenu:   ()   => set({ isMobileMenuOpen: false }),
}))
