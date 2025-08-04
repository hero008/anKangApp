import React,{useState} from 'react'
import {
    View,
    Text,
    StyleSheet
} from 'react-native'
import Modal from 'react-native-modalbox'
import { Datepicker, Timepicker } from 'beeshell'
import Util from '../common/utils'

const timePicker = (props) => {
    const [date, setDate] = useState(Util.dateFormat('YYYY-mm-dd', new Date()))
    const [time, setTime] = useState(Util.dateFormat('HH:MM:SS', new Date()))

    const onPickTime = ()=>{
        let val = date + ' ' + time
        props.onCancel()
        props.onPickTime(val)
    }


    return (
        <Modal
            isOpen={props.isOpen}
            style={styles.modal_view}
            position={'bottom'}
            swipeToClose={false}
            backdropPressToClose={true}
            onClosed={() => props.onCancel()}
        >
            <View style={styles.between_rows}>
                <Text onPress={() => props.onCancel()}>取消</Text>
                <Text onPress={()=>onPickTime()}>确定</Text>
            </View>
            <View style={{ flex: 1, flexDirection: 'row', paddingTop: 10 }}>
                <View style={{ flex: 3 }}>
                    <Datepicker
                        proportion={[1, 1, 1]}
                        startYear={2020}
                        numberOfYears={10}
                        date={date}
                        onChange={(date) => {
                            LOG('====>>>>', date)
                            setDate(date)
                        }}
                    />
                </View>
                <View style={{ flex: props.showSeconds ? 3 : 2 }}>
                    <Timepicker
                        proportion={[1, 1, props.showSeconds?1:0]}
                        hourStep={1}
                        minuteStep={1}
                        secondStep={1}
                        value={time}
                        onChange={(value) => {
                            LOG('========',value)
                            setTime(value)
                        }}
                    />
                </View>
            </View>
        </Modal>
    )
}
export default timePicker
const styles = StyleSheet.create({
    modal_view: {
        height: 250,
        paddingTop: 15,
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
    },
    between_rows: {
        paddingHorizontal: 15,
        paddingBottom: 15,
        paddingTop:10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent:'space-between'
    }
})