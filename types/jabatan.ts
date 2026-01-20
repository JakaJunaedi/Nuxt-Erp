export interface Jabatan {
  id: string
  name: string
  level: number
}

export interface JabatanWithCount extends Jabatan {
  _count: {
    employees: number
  }
}

export interface CreateJabatanRequest {
  name: string
  level: number
}

export interface UpdateJabatanRequest {
  name?: string
  level?: number
}
