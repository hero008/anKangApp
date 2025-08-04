import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    DeviceEventEmitter,
    Alert
} from 'react-native'
import Header from '../../component/header'
import Loading from '../../component/loading'
import Api from '../../api/api'
import util from '../../common/utils'

// 抢单界面 //  接单状态
export default class orderBuffer extends Component {
    constructor() {
        super()
        this.state = {
            time: 3
        }
    }

    componentDidMount() {
        this.setTimer()
        this.props.navigation.addListener('beforeRemove', (e) => {
            if (!this.timer) {
                return;
            }
            // Prevent default behavior of leaving the screen
            e.preventDefault();
        })
    }

    setTimer() {

        this.timer = setInterval(() => {
            let { time } = this.state
            time--
            if (time <= 0) {
                this.clearTimer()
                this.getResult()
            }
            this.setState({ time })
        }, 1000);
    }

    clearTimer() {
        this.timer && clearInterval(this.timer)
        this.timer = null
    }

    getResult() {
        let params = this.props.route.params
        let obj = {
            order_sn: params.order_sn
        }
        Api.checkOrder(obj).then(res => {
            DeviceEventEmitter.emit('changeOrder')
            if (res.status == 0) {
                Alert.alert('', '恭喜你,成功抢到订单', [{
                    text: '返回大厅',
                    onPress: () => {
                       this.backHall()
                    }
                }, {
                    text: '开始订单',
                    onPress: () => {
                        this.props.navigation.replace('orderRoute', {
                            order_sn: params.order_sn
                        })
                    }
                }])
            } else {
                Alert.alert('', '很遗憾,你没有抢到订单', [{
                    text: '返回大厅',
                    onPress: () => {
                        this.props.navigation.pop()
                    }
                }])
            }
        })

    }

    backHall(){
        // 通知获取大厅订单
        DeviceEventEmitter.emit('getCurOrder')
        this.props.navigation.pop()
    }


    render() {
        return (
            <View style={{ flex: 1, }}>
                <Header navigation={this.props.navigation} initObj={{ title: '接单状态' }} />
                <View style={{ flex: 1 }}>
                    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                        <View style={styles.circle_view}>
                            <Text style={{ fontSize: 20, color: "#000", fontWeight: "bold" }}>{this.state.time}</Text>
                        </View>
                        <Text style={{ marginTop: 10 }}>请耐心等待抢单结果</Text>
                    </View>
                </View>
            </View>
        )
    }
}

const styles = StyleSheet.create({
    circle_view: {
        width: 90,
        height: 90,
        borderRadius: 45,
        borderWidth: 1,
        borderColor: "#F1B603",
        marginTop: 50,
        alignItems: 'center',
        justifyContent: 'center'
    }
})