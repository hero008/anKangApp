import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView
} from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import api from '../../api/api'
import Loading from '../../component/loading'
import util from '../../common/utils'
export default class setting extends Component {
    constructor(props) {
        super(props)
        this.state = {
            mode: 1,//抢单模式 0:指派模式 1:抢单模式
            isLoading: false,
            is_realtime_order: 1,//是否接实时单
            order_area: -1,//听单距离 -1:无限 其他:具体
            is_appoint_order: 1,//是否接预约订单
            is_voice: 1,//是否开启语音播报
            distance:{}
        }
    }

    componentDidMount() {
        this.getConfig()
    }


    async getConfig() {
        await this.setLoading(true)
        api.getDistanceConfig().then(res=>{
            this.setState({
                distance:res.data
            })
        })
        api.getModeConfig().then(res => {
            this.setLoading(false)
            this.setState({
                is_realtime_order: res.data.config.is_now_order,
                mode: res.data.config.is_preempt_order,
                order_area: res.data.config.max_distance,
                is_appoint_order: res.data.config.is_appointment_order,
                is_voice: res.data.config.is_mp3_order
            })
        })
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }

    changeConfig(type, val) {
        let mode
        let {distance} = this.state
        if (type == 'real') {
            mode = 'is_realtime_order'
        } else if (type == 'mode') {
            mode = 'mode'
            let area = val==1?(distance.type1List||[]):(distance.type0List||[])
            this.setState({
                order_area:area[0].dis_val
            })
        } else if (type == 'area') {
            mode = 'order_area'
        } else if (type == 'appoint') {
            mode = 'is_appoint_order'
        } else if (type == 'voice') {
            mode = 'is_voice'
        }
        if(mode=='order_area'){
            this.setState({
                [mode]:val
            })
        }else{
            this.setState({
                [mode]:val?1:0
            })
        }
    }

    async saveConfig(){
        let { mode, is_realtime_order, order_area, is_appoint_order, is_voice } = this.state
        LOG('=====',order_area)
        let obj={
            is_mp3_order:is_voice,
            is_appointment_order:is_appoint_order,
            is_now_order:is_realtime_order,
            is_preempt_order:mode,
            max_distance:order_area
        }
        await this.setLoading(true)
        api.saveModeConfig(obj).then(res=>{
            this.setLoading(false)
            util.onToast(res.status==0?'保存成功':'保存失败')
        })
    }

    render() {
        let { mode, is_realtime_order, order_area, is_appoint_order, is_voice,distance } = this.state
        let area = mode==1?(distance.type1List||[]):(distance.type0List||[])
        return (
            <View style={{ flex: 1, backgroundColor: "#fff" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '模式设置' }} />
                <ScrollView style={{ flex: 1 }}>
                    <View style={{ padding: 15, }}>
                        <Text style={{ fontSize: 16, color: "#111111", fontWeight: "bold" }}>设置听单类型</Text>
                        <View style={{ alignItems: 'center', paddingTop: 10, paddingBottom: 20 }}>
                            <View style={styles.active_circle}>
                                <Image
                                    source={require('../../static/check.png')}
                                    style={{ width: 20, height: 20 }}
                                />
                            </View>
                            <Text style={{ fontSize: 14, color: '#111111' }}>出租车</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, color: "#111111", fontWeight: "bold" }}>实时单</Text>
                            <TouchableOpacity onPress={() => this.changeConfig('real', !is_realtime_order)}>
                                <Image
                                    source={is_realtime_order ? require('../../static/switch_on.png') : require('../../static/switch_off.png')}
                                    style={{ width: 40, height: 20 }}
                                />
                            </TouchableOpacity>
                        </View>
                        <Text style={{ fontSize: 14, color: '#111111' }}>设置指派 - 抢单</Text>
                        <View style={{ flexDirection: 'row', paddingHorizontal: 8, paddingTop: 15 }}>
                            {/* <TouchableOpacity onPress={() => this.changeConfig('mode', 0)} style={[styles.mode_item, mode == 0 ? styles.mode_avtive : '']}>
                                <Text style={mode == 0 ? { fontSize: 14, color: "#F1B603" } : { fontSize: 14, color: '#111111' }}>指派模式</Text>
                            </TouchableOpacity> */}
                            <TouchableOpacity onPress={() => this.changeConfig('mode', 1)} style={[styles.mode_item, mode == 1 ? styles.mode_avtive : '']}>
                                <Text style={mode == 1 ? { fontSize: 14, color: "#F1B603" } : { fontSize: 14, color: '#111111' }}>抢单模式</Text>
                            </TouchableOpacity>
                            <View style={{flex:1}}/>
                        </View>
                        <View style={{ paddingTop: 20 }}>
                            <Text style={{ fontSize: 14, color: '#111111' }}>实时听单范围</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap:'wrap', paddingTop: 15 }}>
                                {
                                    area.map((item, index) => {
                                        return (
                                            <TouchableOpacity onPress={() => this.changeConfig('area', item.dis_val)} style={[styles.distance_item, item.dis_val == order_area ? styles.area_avtive : '']} key={index}>
                                                <Text style={item.dis_val == order_area ? { fontSize: 14, color: "#fff" } : { fontSize: 14, color: '#111111' }}>{item.dis_name}</Text>
                                            </TouchableOpacity>
                                        )
                                    })
                                }
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 30 }}>
                            <Text style={{ fontSize: 16, color: "#111111", fontWeight: "bold" }}>预约单</Text>
                            <TouchableOpacity onPress={() => this.changeConfig('appoint', !is_appoint_order)}>
                                <Image
                                    source={is_appoint_order ? require('../../static/switch_on.png') : require('../../static/switch_off.png')}
                                    style={{ width: 40, height: 20 }}
                                />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 15 }}>
                            <Text style={{ fontSize: 16, color: "#111111", fontWeight: "bold" }}>自动语音播报</Text>
                            <TouchableOpacity onPress={() => this.changeConfig('voice', !is_voice)}>
                                <Image
                                    source={is_voice ? require('../../static/switch_on.png') : require('../../static/switch_off.png')}
                                    style={{ width: 40, height: 20 }}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
                <View style={{ paddingHorizontal: 40, paddingBottom: 40 }}>
                    <TouchableOpacity onPress={()=>this.saveConfig()} style={styles.save_btn}>
                        <Text style={{ fontSize: 15, color: "#111" }}>保存设置</Text>
                    </TouchableOpacity>
                </View>
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    active_circle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#F1B603",
        marginBottom: 10
    },
    mode_item: {
        flex: 1,
        height: 38,
        borderWidth: 1,
        borderColor: "#CCCCCC",
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 5
    },
    mode_avtive: {
        borderWidth: 1,
        borderColor: "#F1B603",
    },
    distance_item: {
        width: 70,
        height: 36,
        backgroundColor: "#EEEEEE",
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight:8,
        marginBottom:8
    },
    area_avtive: {
        backgroundColor: '#F1B603'
    },
    save_btn: {
        backgroundColor: "#F1B603",
        height: 46,
        borderRadius: 23,
        alignItems: 'center',
        justifyContent: 'center'
    }
})