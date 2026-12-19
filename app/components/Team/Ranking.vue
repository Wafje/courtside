<template>
  <div class="py-4">
    <template v-if="poule">
      <h2 class="text-base font-semibold leading-7">
        Poule:
      </h2>
      <p class="font-thin">
        {{ poule.naam }}<template v-if="team?.categorie">
          - {{ team.categorie }}
        </template>
      </p>
      <table class="mt-4 w-full whitespace-nowrap text-left border-separate border-spacing-y-4">
        <colgroup>
          <col class="">
          <col class="w-full sm:w-6/12">
          <col class="">
          <col class="">
          <col class="">
          <col class="">
          <col class="">
          <col class="">
        </colgroup>
        <thead class="border-b border-white/10 text-sm leading-6 ">
          <tr>
            <th
              scope="col"
              class="py-2 px-2 text-left font-semibold sm:table-cell"
            >
              R
            </th>
            <th
              scope="col"
              class="py-2 px-2 font-semibold"
            >
              Team
            </th>
            <th
              scope="col"
              class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
            >
              W
            </th>
            <th
              scope="col"
              class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
            >
              D
            </th>
            <th
              scope="col"
              class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
            >
              L
            </th>
            <th
              scope="col"
              class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
            >
              +
            </th>
            <th
              scope="col"
              class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
            >
              -
            </th>
            <th
              scope="col"
              class="py-2 px-2 text-center font-semibold sm:table-cell"
            >
              P
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          <tr
            v-for="row in poule.teams"
            :key="row.guid"
          >
            <td class="text-yellow-600 px-2 text-left">
              {{ row.rangNr?.trim() }}
            </td>
            <td class="px-2 text-left">
              {{ row.naam }}
            </td>
            <td class="hidden px-2 text-center sm:table-cell font-thin">
              {{ row.wedWinst }}
            </td>
            <td class="hidden px-2 text-center sm:table-cell font-thin">
              {{ row.wedGelijk }}
            </td>
            <td class="hidden px-2 text-center sm:table-cell font-thin">
              {{ row.wedVerloren }}
            </td>
            <td class="hidden px-2 text-center sm:table-cell font-thin">
              {{ row.ptVoor }}
            </td>
            <td class="hidden px-2 text-center sm:table-cell font-thin">
              {{ row.ptTegen }}
            </td>
            <td class="px-2 text-center sm:table-cell">
              {{ row.wedPunt }}
            </td>
          </tr>
        </tbody>
      </table>
    </template>
    <p
      v-else
      class="font-thin"
    >
      No ranking available.
    </p>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ teamguid: string }>()

const API = 'https://vblcb.wisseq.eu/VBLCB_WebService/data'

// Minimal response shapes; replaced by shared types in phase 2b.
interface ClubTeam { guid: string, categorie?: string, poules?: Array<{ guid: string }> }
interface Standing {
  guid: string
  naam: string
  rangNr?: string
  wedWinst?: string
  wedGelijk?: string
  wedVerloren?: string
  ptVoor?: string
  ptTegen?: string
  wedPunt?: string
}
interface Poule { guid: string, naam: string, teams: Standing[] }

// TeamDetailByGuid no longer returns data: find the team's poules through its club,
// then load the standings of the first one (the league) with pouleByGuid.
const clubGuid = props.teamguid.match(/BVBL\d+/)?.[0]
const { data: club } = await useFetch<Array<{ teams?: ClubTeam[] }>>(`${API}/OrgDetailByGuid`, { query: { issguid: clubGuid } })
const team = club.value?.[0]?.teams?.find(t => t.guid === props.teamguid)
const pouleGuid = team?.poules?.[0]?.guid

const poule = pouleGuid
  ? (await useFetch<Poule[]>(`${API}/pouleByGuid`, { query: { pouleguid: pouleGuid } })).data.value?.[0]
  : undefined
</script>
