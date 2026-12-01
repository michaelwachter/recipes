<template>
    <v-form>
        <p class="text-h6">{{ $t('Profile') }}</p>
        <v-divider class="mb-3"></v-divider>

        <thank-you-note ></thank-you-note>

        <!--                    <v-label>Avatar</v-label><br/>-->
        <!--                    <v-avatar class="mt-3 mb-3" style="height: 10vh; width: 10vh" color="info">V</v-avatar> Feature coming in a future Version of Tandoor.-->

        <v-text-field class="mt-3" :label="$t('First_name')" v-model="user.firstName"></v-text-field>
        <v-text-field :label="$t('Last_name')" v-model="user.lastName"></v-text-field>
        <v-btn color="success" prepend-icon="$save" @click="save()">{{ $t('Save') }}</v-btn>



        <p class="text-h6 mt-3">{{ $t('DeviceSettings') }}</p>
        <p class="text-disabled">{{ $t('DeviceSettingsHelp') }}</p>

        <v-checkbox v-model="useUserPreferenceStore().deviceSettings.start_showMealPlan" :label="$t('ShowMealPlanOnStartPage')"></v-checkbox>

        <!-- fork: hide menu entries that are not used on this device -->
        <p class="text-subtitle-1 mt-2">{{ $t('MenuEntries') }}</p>
        <p class="text-disabled text-body-2">{{ $t('MenuEntriesHelp') }}</p>
        <v-checkbox v-for="entry in useNavigation().getHideableNavigation()" :key="entry.key" density="compact" hide-details
                    :prepend-icon="entry.icon" :label="entry.title"
                    :model-value="!(useUserPreferenceStore().deviceSettings.nav_hiddenItems ?? []).includes(entry.key)"
                    @update:model-value="(visible: boolean | null) => setNavigationItemVisible(entry.key, !!visible)"></v-checkbox>
        <div class="mb-4"></div>

        <v-btn @click="useUserPreferenceStore().resetDeviceSettings()" color="warning">{{ $t('Reset') }}</v-btn>  <br/>
        <v-btn @click="useUserPreferenceStore().deviceSettings.general_closedHelpAlerts = []" color="warning" class="mt-1">{{ $t('ResetHelp') }}</v-btn> <br/>
        <v-btn color="info" class="mt-1">
            <message-list-dialog></message-list-dialog>
            {{ $t('Messages') }}
        </v-btn>

    </v-form>
</template>


<script setup lang="ts">
import {useNavigation} from "@/composables/useNavigation";

import {onMounted, ref} from "vue";
import {ApiApi, User} from "@/openapi";
import {ErrorMessageType, PreparedMessage, useMessageStore} from "@/stores/MessageStore";
import {useUserPreferenceStore} from "@/stores/UserPreferenceStore";
import {useDjangoUrls} from "@/composables/useDjangoUrls";
import ThankYouNote from "@/components/display/ThankYouNote.vue";
import MessageListDialog from "@/components/dialogs/MessageListDialog.vue";

const user = ref({} as User)

onMounted(() => {
    let api = new ApiApi()

    api.apiUserRetrieve({id: useUserPreferenceStore().userSettings.user.id}).then(r => {
        user.value = r
    }).catch(err => {
        useMessageStore().addError(ErrorMessageType.FETCH_ERROR, err)
    })
})

function save() {
    let api = new ApiApi()
    api.apiUserPartialUpdate({id: user.value.id!, patchedUser: user.value}).then(r => {
        user.value = r
        useMessageStore().addPreparedMessage(PreparedMessage.UPDATE_SUCCESS)
    }).catch(err => {
        useMessageStore().addError(ErrorMessageType.UPDATE_ERROR, err)
    })
}


/**
 * fork: show or hide one menu entry on this device
 */
function setNavigationItemVisible(key: string, visible: boolean) {
    const hidden = new Set(useUserPreferenceStore().deviceSettings.nav_hiddenItems ?? [])
    if (visible) {
        hidden.delete(key)
    } else {
        hidden.add(key)
    }
    useUserPreferenceStore().deviceSettings.nav_hiddenItems = [...hidden]
}

</script>

<style scoped>

</style>