import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    TextInput,
    FlatList,
    Alert
} from 'react-native'
import Header from '../../component/header'
import Api from '../../api/api'
import Loading from '../../component/loading'
import util from '../../common/utils'
import Icon from 'react-native-vector-icons/Ionicons'
// 我的车辆界面
export default class myCar extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isLoading: false,
            cars: [],
            isEdit: false,
            defaultIndex: -1
        }
    }

    changeLoading(val) {
        this.setState({ isLoading: val })
    }

    componentDidMount() {
        this.getCars()
    }

    // 获取我的车辆
    getCars() {
        this.changeLoading(true)
        Api.getCarList().then(res => {
            this.changeLoading(false)
            let list = res.data.list || []
            let index = list.findIndex((item) => item.is_default == 1)
            this.setState({
                cars: list,
                defaultIndex: index
            })
        })
    }

    // 是否删除车辆
    onDelCar(item) {
        Alert.alert('', '请确认是否删除车辆', [
            { text: '取消' },
            { text: '确认', onPress: () => this.onSubmitDel(item) }
        ])
    }


    // 确认删除
    onSubmitDel(item) {
        this.setState({ isEdit: false })
        let obj = {
            id: item.id
        }
        this.changeLoading(true)
        Api.delCar(obj).then(res => {
            this.changeLoading(false)
            util.onToast(res.msg)
            if (res.status == 0) {
                this.getCars()
            }
        })
    }

    //认证车辆
    toEdit(item){
        this.props.navigation.push('carAuth',{
            car:item,
            callback:()=>{
                this.getCars()
            }
        })
    }


    carItem(item, index) {
        let obj = this.statusObj(item)
        let { isEdit, defaultIndex } = this.state
        let name = index == defaultIndex ? 'checkmark-circle-outline' : 'ellipse-outline'
        let color = index == defaultIndex ? '#ff9700' : '#696969'
        let editable = item.car_status === 1 && !item.is_default
        return (
            <View style={styles.car_item} key={index}>
                {
                    isEdit ?
                        <>
                            {
                                item.car_status == 1 ?
                                    <TouchableOpacity
                                        onPress={() => this.setState({ defaultIndex: index })}
                                    >
                                        <Icon name={name} size={20} color={color} />
                                    </TouchableOpacity> :
                                    <View>
                                        <Icon name={'ellipse-outline'} size={20} color={'#eaeaea'} />
                                    </View>
                            }
                        </> : null
                }
                <Image
                    source={require('../../static/car_demo.png')}
                    style={{ width: 100, height: 67 }}
                />
                <View style={{ flex: 1, height: 67, justifyContent: 'center' }}>
                    <Text style={{ fontSize: 14, color: "#333", marginBottom: 5 }}>{item.car_number}</Text>
                    <Text style={{ fontSize: 12, color: "#9a9a9a" }}>车辆电召号:{item.car_call_phone}</Text>
                </View>
                {
                    isEdit ?
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text onPress={() => this.onDelCar(item)} style={{ fontSize: 12, color: "#ef0000" }}>删除</Text>
                            <Text onPress={()=>this.toEdit(item)} style={{ fontSize: 12, color: "#00a5f4", marginLeft: 10 }}>编辑</Text>
                        </View> :
                        <View style={[styles.status_view, { backgroundColor: obj.color }]}>
                            <Text style={{ fontSize: 10, color: "#fff" }}>{obj.txt}</Text>
                        </View>
                }

            </View>
        )
    }

    statusObj(item) {
        let color = ''
        let txt = ''
        if (item.car_status == 1) {
            if (item.is_default) {
                txt = '默认车辆'
                color = '#ff9700'
            }
        } else if (item.car_status == 0) {
            txt = '审核中'
            color = '#00a5f4'
        } else if (item.car_status == -1) {
            txt = '审核驳回'
            color = '#ef0000'
        }
        return {
            txt,
            color
        }
    }

    toCar() {
        this.props.navigation.push('carAuth', {
            callback: () => {
                this.getCars()
            }
        })
    }

    async setDefault() {
        let { defaultIndex, cars } = this.state
        if (defaultIndex === -1) {
            util.onToast('请先选择默认车辆')
            return false
        }
        let id = cars[defaultIndex].id
        let obj = {
            id
        }
        await this.changeLoading(true)
        this.setState({ isEdit: false })
        Api.setDefaultCar(obj).then(res => {
            this.changeLoading(false)
            util.onToast(res.msg)
            if (res.status == 0) {
                this.getCars()
            }
        })
    }

    render() {
        let { isEdit, cars } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#F7F7F7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '我的车辆' }} />
                {
                    cars.length > 0 ?
                        <View style={{ flex: 1 }}>
                            <ScrollView style={{ flex: 1 }}>
                                <View style={{ padding: 10 }}>
                                    {
                                        this.state.cars.map((item, index) => {
                                            return this.carItem(item, index)
                                        })
                                    }
                                </View>
                            </ScrollView>
                            <View style={{ backgroundColor: "#fff", padding: 10, flexDirection: 'row' }}>
                                {
                                    isEdit ?
                                        <>
                                            <TouchableOpacity onPress={() => this.setState({isEdit:false})} style={[styles.bottom_btn,{backgroundColor:"#9a9a9a"}]}>
                                                <Text style={{ fontSize: 14, color: "#fff" }}>取消</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity onPress={() => this.setDefault()} style={[styles.bottom_btn,{backgroundColor:"#ff9700"}]}>
                                                <Text style={{ fontSize: 14, color: "#fff" }}>确认</Text>
                                            </TouchableOpacity>
                                        </> :
                                        <>
                                            <TouchableOpacity onPress={() => this.toCar()} style={[styles.bottom_btn, { backgroundColor: "#00a5f4" }]}>
                                                <Text style={{ fontSize: 14, color: "#fff" }}>认证车辆</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity onPress={() => this.setState({ isEdit: true })} style={[styles.bottom_btn, { backgroundColor: "#ff9700" }]}>
                                                <Text style={{ fontSize: 14, color: "#fff" }}>设置默认车辆</Text>
                                            </TouchableOpacity>
                                        </>
                                }
                            </View>
                        </View> :
                        <View style={{ flex: 1, alignItems: 'center', paddingTop: 150 }}>
                            <Image
                                source={require('../../static/empty.png')}
                                style={{ width: 190, height: 160, marginBottom: 20 }}
                            />
                            <Text style={{ fontSize: 14, color: "#9a9a9a" }}>你还认证过车辆 <Text onPress={() => this.toCar()} style={{ color: "#00a5f4", textDecorationLine: "underline" }}>去认证</Text></Text>
                        </View>
                }
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    car_item: {
        backgroundColor: "#fff",
        borderRadius: 10,
        flexDirection: 'row',
        padding: 10,
        marginBottom: 10,
        alignItems: 'center'
    },
    status_view: {
        position: 'absolute',
        borderTopRightRadius: 10,
        borderBottomLeftRadius: 10,
        height: 28,
        width: 70,
        top: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center'
    },
    bottom_btn: {
        flex: 1,
        height: 36,
        borderRadius: 18,
        marginHorizontal: 5,
        alignItems: 'center',
        justifyContent: 'center'
    },
    submit_btn: {
        flex: 1,
        height: 36,
        borderRadius: 18,
        marginHorizontal: 5,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#ff9700"
    }
})