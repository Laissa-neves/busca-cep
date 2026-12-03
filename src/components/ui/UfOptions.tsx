import { UFS } from '../../lib/ufs'

export function UfOptions() {
  return (
    <>
      <option value="">Selecione</option>
      {UFS.map((uf) => (
        <option key={uf} value={uf}>
          {uf}
        </option>
      ))}
    </>
  )
}
