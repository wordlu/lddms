<template>
  <div class="wrap">
    <div class="desc">
      <span class="label">ldviz{{ t('common.version') }}:</span> {{ soft_version }}
    </div>
    <div class="desc">
      <span class="label">{{ t('common.fe') }}{{ t('common.version') }}:</span> {{ fe_ver }}
    </div>
    <div class="desc">
      <span class="label">{{ t('common.be') }}{{ t('common.version') }}:</span> {{ version }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { getVersion, getVizVersion } from '@/api/api_v1/data_source'
import { ref } from 'vue'
import config from '../../../../package.json'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const version = ref<string>('--')
const soft_version = ref<string>('--')
const fe_ver = ref(config.version)

function getSoftVersion() {
  getVersion().then((res) => {
    version.value = res.version
  })
  getVizVersion().then((res) => {
    soft_version.value = res.version
  })
}

defineExpose({ getSoftVersion })
</script>

<style lang="scss" scoped>
.wrap {
  padding: 16px 24px;
  .desc {
    line-height: 36px;
    .label {
      color: #636363;
    }
  }
}
</style>
