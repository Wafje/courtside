<template>
  <ul
    role="list"
    class="divide-y divide-gray-100"
  >
    <li
      v-for="match in matches"
      :key="match.guid"
    >
      <div class="flex flex-col items-center pt-4">
        <div class="font-thin">
          {{ formatMatchDate(match.datumString, match.beginTijd) }}
        </div>
        <div class="py-1 flex flex-row justify-between w-full">
          <div class="flex-1 flex items-center justify-start">
            <img
              class="h-8 w-8 rounded-full bg-gray-50 ring-2 ring-white object-cover"
              :src="getImageUrl(match.tTGUID)"
            >
            <span class="px-2 text-xs font-thin">{{ match.tTNaam }}</span>
          </div>
          <div class="px-1 shrink font-semibold">
            <NuxtLink
              v-if="match.uitslag"
              :to="`/match/${match.guid}`"
              class="inline-flex items-center gap-x-1.5 rounded-md bg-white text-yellow-700 shadow-sm px-3 py-2 text-base font-semibold hover:bg-yellow-50"
            >
              {{ convertScore(match.uitslag) }}
            </NuxtLink>
          </div>
          <div class="flex-1 flex items-center justify-end text-right">
            <span class="px-2 text-xs font-thin">{{ match.tUNaam }}</span>
            <img
              class="h-8 w-8 rounded-full bg-gray-50 ring-2 ring-white object-cover"
              :src="getImageUrl(match.tUGUID)"
            >
          </div>
        </div>
      </div>
      <div class="flex justify-end py-4">
        <button
          type="button"
          class="inline-flex items-center gap-x-1.5 rounded-md bg-white text-yellow-700 shadow-sm px-3 py-2 text-xs font-semibold hover:bg-yellow-50"
          @click="openMaps(match.guid)"
        >
          {{ match.accNaam }}
          <MapPinIcon
            class="-mr-0.5 h-5 w-5"
            aria-hidden="true"
          />
        </button>
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { MapPinIcon } from '@heroicons/vue/24/outline'

const props = defineProps<{ teamguid: string }>()

const url = new URL('https://vblcb.wisseq.eu/VBLCB_WebService/data/TeamMatchesByGuid')
url.searchParams.append('teamguid', props.teamguid)

// Minimal shape of a TeamMatchesByGuid row; replaced by shared types in phase 2b.
interface TeamMatch {
  guid: string
  tTGUID: string
  tTNaam: string
  tUGUID: string
  tUNaam: string
  datumString: string
  beginTijd: string
  jsDTCode: number
  uitslag: string
  accNaam: string
}

const resp = await useFetch<TeamMatch[]>(url.toString())
const matches = [...(resp.data.value ?? [])].sort((a, b) => a.jsDTCode - b.jsDTCode)

const getImageUrl = (guid: string) => {
  const regex = /BVBL\d+/g
  return `https://vblcb.wisseq.eu/vbldata/organisatie/${guid.match(regex)}_Small.jpg`
}

const convertScore = (score: string) => {
  const regex = /\d+/g
  const arr = [...score.matchAll(regex)]

  if (arr.length === 2) {
    return `${arr[0]} - ${arr[1]}`
  }
  else if (score === '') {
    return ''
  }
  else {
    return '? - ?'
  }
}

const { isAndroid, isSafari } = useDevice()

const getAddress = async (matchGuid: string) => {
  // MatchByWedGuid returns the match object directly (it used to be wrapped in `doc`).
  // Typed fully in phase 2b; only the venue is needed here.
  type Venue = { naam?: string, adres?: Record<string, string | undefined> }
  const resp = await $fetch<Array<{ accommodatieDoc?: Venue }>>('https://vblcb.wisseq.eu/VBLCB_WebService/data/MatchByWedGuid', {
    query: { issguid: matchGuid },
  })
  const acc = resp?.[0]?.accommodatieDoc
  if (!acc) {
    return ''
  }
  const adres = acc.adres || {}

  return [acc.naam, adres.straat, `${adres.huisNr || ''}${adres.huisNrToev || ''}`, adres.postcode, adres.plaats]
    .filter(Boolean)
    .join(' ')
}

const getAddressURI = async (matchGuid: string) => {
  const query = encodeURIComponent(await getAddress(matchGuid))

  if (isAndroid) {
    return new URL('geo:0,0?q=' + query)
  }
  else if (isSafari) {
    return new URL('https://maps.apple.com/?q=' + query)
  }
  else {
    return new URL('https://maps.google.com/?q=' + query)
  }
}

const openMaps = (matchGuid: string) => {
  getAddressURI(matchGuid).then((url) => {
    if (isSafari) {
      window.location.assign(url)
    }
    else {
      window.open(url)
    }
  })
}
</script>
