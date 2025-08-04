import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    PermissionsAndroid,
    Alert, DeviceEventEmitter,
    Platform
} from 'react-native'
import Header from '../../component/header'
import util from '../../common/utils'
import Icon from 'react-native-vector-icons/Ionicons'
import myStorage from "../../common/myStorage";
import {CommonActions} from "@react-navigation/native";
import Api from '../../api/api'
import {check,PERMISSIONS} from 'react-native-permissions'

//安全中心 界面
export default class security extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isAuthorize: false
        }
    }

    componentDidMount() {
        this.getAuth()
    }

    getAuth(){
        if(Platform.OS==='ios'){
            check(PERMISSIONS.IOS.MICROPHONE).then(res=>{
                this.setState({
                    isAuthorize: res==='granted'
                })
            })
        }else{
            PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO).then(res => {
                this.setState({
                    isAuthorize: res
                })
            })
        }

    }

    toPassword() {
        this.props.navigation.push('changePassword')
    }
    toScope() {
        this.props.navigation.push('audioScope',{
            callback:()=>{
                this.getAuth()
            }
        })
    }

    toCancelAccount(){
        Alert.alert("提示","确认注销账号？注销成功后将无法恢复",[
            { text: '取消' },
            { text: '确认', onPress: () => this.onSubmitDel() }
        ])
    }

    async onSubmitDel(){
        Api.cancelDriver().then(async res=>{
            util.onToast('注销成功')
            await myStorage.removeStorage('userData')
            DeviceEventEmitter.emit('logout')
            const resetAction = CommonActions.reset({
                index: 1,
                routes: [
                    { name: 'login' }
                ],
            })
            this.props.navigation.dispatch(resetAction)
        })


    }

    render() {
        let { isAuthorize } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#F7F7F7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: "安全中心" }} />
                <TouchableOpacity onPress={() => this.toScope()} style={[styles.rows_item, styles.top_item]}>
                    <Text style={{ fontSize: 15, color: "#1C2438" }}>行程录音</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        {
                            isAuthorize ?
                                <Text style={{ fontSize: 13, color: '#333333' }}>已授权</Text> :
                                <Text style={{ fontSize: 13, color: '#808080' }}>未授权</Text>
                        }

                        <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                    </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => this.toPassword()} style={[styles.rows_item]}>
                    <Text style={{ fontSize: 15, color: "#1C2438" }}>修改密码</Text>
                    <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => this.toCancelAccount()} style={[styles.rows_item]}>
                    <Text style={{ fontSize: 15, color: "#1C2438" }}>账号注销</Text>
                    <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                </TouchableOpacity>
            </View>
        )
    }
}
const styles = StyleSheet.create({
    top_item: {
        marginTop: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#EAEAEA"
    },
    rows_item: {
        backgroundColor: "#fff",
        paddingHorizontal: 15,
        height: 50,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    }
})
